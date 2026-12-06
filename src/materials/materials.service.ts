import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
    OnModuleInit
} from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { IsNull, Not, Repository } from "typeorm"
import { BuildingMaterialEntity } from "./entities/building-material.entity.js"
import { UnitOfMeasure } from "./entities/unit-of-measure.enum.js"
import { WarehouseEntity } from "../warehouses/entities/warehouse.entity.js"
import { StandardEntity } from "../standards/entities/standard.entity.js"
import { SafetySheetEntity } from "../safety-sheets/entities/safety-sheet.entity.js"
import { CreateMaterialDto } from "./dto/create-material.dto.js"
import { UpdateMaterialDto } from "./dto/update-material.dto.js"
import { QueryMaterialsDto } from "./dto/query-materials.dto.js"
import { UpdateStockDto } from "./dto/update-stock.dto.js"
import { UpsertSafetySheetDto } from "../safety-sheets/dto/upsert-safety-sheet.dto.js"
import { SlugService } from "../shared/slug/slug.service.js"

@Injectable()
export class MaterialsService implements OnModuleInit {
    constructor(
        @InjectRepository(BuildingMaterialEntity)
        private materialRepo: Repository<BuildingMaterialEntity>,
        @InjectRepository(WarehouseEntity)
        private warehouseRepo: Repository<WarehouseEntity>,
        @InjectRepository(StandardEntity)
        private standardRepo: Repository<StandardEntity>,
        @InjectRepository(SafetySheetEntity)
        private sheetRepo: Repository<SafetySheetEntity>,
        private slugService: SlugService
    ) {}

    // якщо база порожня - додаємо тестові дані
    async onModuleInit() {
        const count = await this.materialRepo.count({ withDeleted: true })
        if (count > 0) {
            console.log("[MaterialsService] В базі вже є " + count + " матеріалів")
            return
        }

        const kyiv = await this.warehouseRepo.save(
            this.warehouseRepo.create({
                name: "Склад Київ-Північ",
                city: "Київ",
                address: "вул. Межова, 12",
                capacityTons: 1200
            })
        )
        const lviv = await this.warehouseRepo.save(
            this.warehouseRepo.create({
                name: "Склад Львів-Захід",
                city: "Львів",
                address: "вул. Городоцька, 301",
                capacityTons: 800
            })
        )

        const cement = await this.create({
            sku: "CEM-PC500-25",
            title: "Цемент ПЦ II/А-Ш-500, мішок 25 кг",
            price: 245.5,
            unitOfMeasure: UnitOfMeasure.PIECE,
            stockQuantity: 640,
            weightPerUnitKg: 25,
            isHeavyCargo: true,
            warehouseId: kyiv.id,
            standards: ["ДСТУ Б В.2.7-46:2010"]
        })
        await this.upsertSafetySheet(cement.id, {
            hazardClass: 3,
            storageConditions: "Сухе приміщення, на піддонах, вологість до 60%",
            firstAidMeasures: "При потраплянні в очі промити великою кількістю води"
        })

        await this.create({
            sku: "BRK-M150-RED",
            title: "Цегла керамічна повнотіла М-150",
            price: 12.8,
            unitOfMeasure: UnitOfMeasure.PIECE,
            stockQuantity: 15000,
            weightPerUnitKg: 3.6,
            isHeavyCargo: true,
            warehouseId: lviv.id,
            standards: ["ДСТУ Б В.2.7-61:2008"]
        })

        await this.create({
            sku: "GKL-125-WALL",
            title: "Гіпсокартон стіновий 12,5 мм",
            price: 189.99,
            unitOfMeasure: UnitOfMeasure.M2,
            stockQuantity: 420,
            weightPerUnitKg: 8.5,
            isHeavyCargo: false,
            warehouseId: kyiv.id,
            standards: ["ДСТУ Б В.2.7-95:2000", "EN 520:2004"]
        })

        console.log("[MaterialsService] Додано тестові склади і матеріали")
    }

    async create(dto: CreateMaterialDto) {
        const skuExists = await this.materialRepo.exists({ where: { sku: dto.sku }, withDeleted: true })
        if (skuExists) {
            throw new ConflictException(`Матеріал з артикулом ${dto.sku} вже існує`)
        }

        let warehouse: WarehouseEntity | null = null
        if (dto.warehouseId) {
            warehouse = await this.getWarehouse(dto.warehouseId)
        }

        const material = this.materialRepo.create({
            sku: dto.sku,
            title: dto.title,
            price: dto.price,
            unitOfMeasure: dto.unitOfMeasure,
            stockQuantity: dto.stockQuantity,
            weightPerUnitKg: dto.weightPerUnitKg,
            isHeavyCargo: dto.isHeavyCargo,
            slug: await this.makeSlug(dto.title),
            warehouse: warehouse,
            standards: await this.getStandards(dto.standards || [])
        })

        const saved = await this.materialRepo.save(material)
        return this.findOne(saved.id)
    }

    async findAll(query: Partial<QueryMaterialsDto> = {}) {
        const page = query.page || 1
        const limit = query.limit || 10
        const sortBy = query.sortBy || "createdAt"
        const order = query.order || "DESC"

        const qb = this.materialRepo
            .createQueryBuilder("material")
            .leftJoinAndSelect("material.warehouse", "warehouse")

        // фільтр по стандарту через innerJoin
        if (query.standard || query.standardId) {
            qb.innerJoinAndSelect("material.standards", "standard")
            if (query.standard) {
                qb.andWhere("LOWER(standard.code) = LOWER(:standard)", { standard: query.standard })
            }
            if (query.standardId) {
                qb.andWhere("standard.id = :standardId", { standardId: query.standardId })
            }
        } else {
            qb.leftJoinAndSelect("material.standards", "standard")
        }

        if (query.search) {
            qb.andWhere("(material.title ILIKE :search OR material.sku ILIKE :search)", {
                search: `%${query.search}%`
            })
        }
        if (query.unitOfMeasure) {
            qb.andWhere("material.unitOfMeasure = :unit", { unit: query.unitOfMeasure })
        }
        if (query.isHeavyCargo !== undefined) {
            qb.andWhere("material.isHeavyCargo = :heavy", { heavy: query.isHeavyCargo })
        }
        if (query.inStock === true) {
            qb.andWhere("material.stockQuantity > 0")
        }
        if (query.inStock === false) {
            qb.andWhere("material.stockQuantity = 0")
        }
        if (query.maxPrice !== undefined) {
            qb.andWhere("material.price <= :maxPrice", { maxPrice: query.maxPrice })
        }
        if (query.warehouseId) {
            qb.andWhere("warehouse.id = :warehouseId", { warehouseId: query.warehouseId })
        }

        qb.orderBy("material." + sortBy, order)
        qb.skip((page - 1) * limit)
        qb.take(limit)

        const [data, total] = await qb.getManyAndCount()

        return {
            data: data,
            meta: {
                page: page,
                limit: limit,
                total: total,
                totalPages: Math.ceil(total / limit)
            }
        }
    }

    findDeleted() {
        return this.materialRepo.find({
            withDeleted: true,
            where: { deletedAt: Not(IsNull()) },
            order: { deletedAt: "DESC" }
        })
    }

    async findOne(id: string) {
        const material = await this.materialRepo.findOne({
            where: { id },
            relations: { warehouse: true, standards: true, safetySheet: true }
        })
        if (!material) {
            throw new NotFoundException(`Матеріал з ID ${id} не знайдено`)
        }
        return material
    }

    async findBySlug(slug: string) {
        const material = await this.materialRepo.findOne({
            where: { slug: slug.trim().toLowerCase() },
            relations: { warehouse: true, standards: true, safetySheet: true }
        })
        if (!material) {
            throw new NotFoundException(`Матеріал зі slug ${slug} не знайдено`)
        }
        return material
    }

    async update(id: string, dto: UpdateMaterialDto) {
        const material = await this.findOne(id)

        if (dto.sku !== undefined && dto.sku !== material.sku) {
            const skuExists = await this.materialRepo.exists({ where: { sku: dto.sku }, withDeleted: true })
            if (skuExists) {
                throw new ConflictException(`Матеріал з артикулом ${dto.sku} вже існує`)
            }
            material.sku = dto.sku
        }
        if (dto.title !== undefined && dto.title !== material.title) {
            material.title = dto.title
            material.slug = await this.makeSlug(dto.title)
        }
        if (dto.price !== undefined) material.price = dto.price
        if (dto.unitOfMeasure !== undefined) material.unitOfMeasure = dto.unitOfMeasure
        if (dto.stockQuantity !== undefined) material.stockQuantity = dto.stockQuantity
        if (dto.weightPerUnitKg !== undefined) material.weightPerUnitKg = dto.weightPerUnitKg
        if (dto.isHeavyCargo !== undefined) material.isHeavyCargo = dto.isHeavyCargo

        if (dto.warehouseId === null) {
            material.warehouse = null
        } else if (dto.warehouseId !== undefined) {
            material.warehouse = await this.getWarehouse(dto.warehouseId)
        }

        if (dto.standards !== undefined) {
            material.standards = await this.getStandards(dto.standards)
        }

        await this.materialRepo.save(material)
        return this.findOne(id)
    }

    async updateStock(id: string, dto: UpdateStockDto) {
        const material = await this.findOne(id)

        let newQuantity = dto.quantity
        if (dto.operation === "increase") {
            newQuantity = material.stockQuantity + dto.quantity
        }
        if (dto.operation === "decrease") {
            newQuantity = material.stockQuantity - dto.quantity
        }

        if (newQuantity < 0) {
            throw new BadRequestException(
                `Недостатньо на складі: є тільки ${material.stockQuantity} ${material.unitOfMeasure}`
            )
        }

        await this.materialRepo.update(id, { stockQuantity: Math.round(newQuantity * 100) / 100 })
        return this.findOne(id)
    }

    async getSafetySheet(id: string) {
        const material = await this.findOne(id)
        if (!material.safetySheet) {
            throw new NotFoundException(`Для матеріалу ${material.title} ще немає паспорта безпеки`)
        }
        return material.safetySheet
    }

    // створює або оновлює паспорт безпеки
    async upsertSafetySheet(id: string, dto: UpsertSafetySheetDto) {
        const material = await this.findOne(id)

        let sheet = material.safetySheet
        if (!sheet) {
            sheet = this.sheetRepo.create({ material: { id: id } })
        }
        sheet.hazardClass = dto.hazardClass
        sheet.storageConditions = dto.storageConditions
        sheet.firstAidMeasures = dto.firstAidMeasures || null
        sheet.validUntil = dto.validUntil || null

        const saved = await this.sheetRepo.save(sheet)
        // щоб не повертати весь матеріал разом з паспортом
        const { material: m, ...result } = saved
        return result
    }

    async remove(id: string) {
        await this.findOne(id)
        await this.materialRepo.softDelete(id)
    }

    async restore(id: string) {
        const material = await this.materialRepo.findOne({ where: { id }, withDeleted: true })
        if (!material) {
            throw new NotFoundException(`Матеріал з ID ${id} не знайдено`)
        }
        if (material.deletedAt) {
            await this.materialRepo.restore(id)
        }
        return this.findOne(id)
    }

    private async getWarehouse(id: string) {
        const warehouse = await this.warehouseRepo.findOneBy({ id })
        if (!warehouse) {
            throw new NotFoundException(`Склад з ID ${id} не знайдено`)
        }
        return warehouse
    }

    // шукаємо стандарти в базі, яких немає - створяться через cascade
    private async getStandards(codes: string[]) {
        if (codes.length === 0) {
            return []
        }

        const lowerCodes = codes.map(c => c.trim().toLowerCase())
        const found = await this.standardRepo
            .createQueryBuilder("standard")
            .where("LOWER(standard.code) IN (:...codes)", { codes: lowerCodes })
            .getMany()

        const result: StandardEntity[] = []
        for (const code of codes) {
            const existing = found.find(s => s.code.toLowerCase() === code.trim().toLowerCase())
            if (existing) {
                result.push(existing)
            } else {
                result.push(this.standardRepo.create({ code: code.trim() }))
            }
        }
        return result
    }

    private async makeSlug(title: string) {
        const slug = this.slugService.generateSlug(title)
        const exists = await this.materialRepo.exists({ where: { slug }, withDeleted: true })
        if (exists) {
            // якщо такий slug вже є, додаємо число в кінці
            return slug + "-" + Date.now()
        }
        return slug
    }
}
