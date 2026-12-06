import { Test, TestingModule } from "@nestjs/testing"
import { BadRequestException, ConflictException, NotFoundException } from "@nestjs/common"
import { getRepositoryToken } from "@nestjs/typeorm"
import { MaterialsService } from "./materials.service.js"
import { BuildingMaterialEntity } from "./entities/building-material.entity.js"
import { UnitOfMeasure } from "./entities/unit-of-measure.enum.js"
import { WarehouseEntity } from "../warehouses/entities/warehouse.entity.js"
import { StandardEntity } from "../standards/entities/standard.entity.js"
import { SafetySheetEntity } from "../safety-sheets/entities/safety-sheet.entity.js"
import { SlugService } from "../shared/slug/slug.service.js"

const MATERIAL_ID = "5a1c2d3e-4f50-4a61-8b72-93a4b5c6d7e8"
const WAREHOUSE_ID = "6b2d3e4f-5061-4b72-8c83-a4b5c6d7e8f9"

const buildMaterial = (over: Partial<BuildingMaterialEntity> = {}): BuildingMaterialEntity =>
    Object.assign(new BuildingMaterialEntity(), {
        id: MATERIAL_ID,
        sku: "CEM-PC500-25",
        title: "Цемент ПЦ-500",
        slug: "tsement-pts-500",
        price: 245.5,
        unitOfMeasure: UnitOfMeasure.PIECE,
        stockQuantity: 100,
        weightPerUnitKg: 25,
        isHeavyCargo: true,
        warehouse: null,
        standards: [],
        safetySheet: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        ...over
    })

const fakeQueryBuilder = (result: unknown) => {
    const qb: Record<string, ReturnType<typeof vi.fn>> = {}
    for (const name of [
        "leftJoinAndSelect",
        "innerJoinAndSelect",
        "innerJoin",
        "select",
        "where",
        "andWhere",
        "orderBy",
        "addOrderBy",
        "skip",
        "take"
    ]) {
        qb[name] = vi.fn(() => qb)
    }
    qb.getQuery = vi.fn(() => 'SELECT "filtered"."id" FROM "building_materials" "filtered"')
    qb.getManyAndCount = vi.fn(async () => result)
    qb.getMany = vi.fn(async () => result)
    return qb
}

describe("MaterialsService", () => {
    let service: MaterialsService
    const materialRepo = {
        create: vi.fn(dto => Object.assign(new BuildingMaterialEntity(), dto)),
        save: vi.fn(async entity => ({ ...buildMaterial(), ...entity })),
        merge: vi.fn((target, source) => Object.assign(target, source)),
        update: vi.fn(),
        findOne: vi.fn(),
        find: vi.fn(),
        count: vi.fn(),
        exists: vi.fn(async () => false),
        softDelete: vi.fn(),
        restore: vi.fn(),
        createQueryBuilder: vi.fn()
    }
    const warehouseRepo = { findOneBy: vi.fn(), create: vi.fn(), save: vi.fn() }
    const standardRepo = {
        create: vi.fn(dto => Object.assign(new StandardEntity(), dto)),
        createQueryBuilder: vi.fn()
    }
    const sheetRepo = {
        create: vi.fn(dto => Object.assign(new SafetySheetEntity(), dto)),
        merge: vi.fn((target, source) => Object.assign(target, source)),
        save: vi.fn(async entity => ({ id: "sheet-1", ...entity }))
    }

    beforeEach(async () => {
        vi.clearAllMocks()
        const moduleRef: TestingModule = await Test.createTestingModule({
            providers: [
                MaterialsService,
                SlugService,
                {
                    provide: getRepositoryToken(BuildingMaterialEntity),
                    useValue: materialRepo
                },
                {
                    provide: getRepositoryToken(WarehouseEntity),
                    useValue: warehouseRepo
                },
                { provide: getRepositoryToken(StandardEntity), useValue: standardRepo },
                { provide: getRepositoryToken(SafetySheetEntity), useValue: sheetRepo }
            ]
        }).compile()
        service = moduleRef.get(MaterialsService)
    })

    it("create: прив’язує склад і додає нові стандарти через cascade", async () => {
        const warehouse = Object.assign(new WarehouseEntity(), {
            id: WAREHOUSE_ID,
            name: "Склад Київ-Північ"
        })
        const dstu = Object.assign(new StandardEntity(), {
            id: "s1",
            code: "ДСТУ Б В.2.7-61:2008"
        })
        warehouseRepo.findOneBy.mockResolvedValue(warehouse)
        standardRepo.createQueryBuilder.mockReturnValue(fakeQueryBuilder([dstu]))
        materialRepo.findOne.mockResolvedValue(buildMaterial())

        await service.create({
            sku: "BRK-M150",
            title: "Цегла керамічна М-150",
            price: 12.8,
            unitOfMeasure: UnitOfMeasure.PIECE,
            weightPerUnitKg: 3.6,
            warehouseId: WAREHOUSE_ID,
            standards: ["дсту б в.2.7-61:2008", "EN 771-1"]
        })

        const created = materialRepo.create.mock.calls[0][0]
        expect(created.slug).toBe("tsehla-keramichna-m-150")
        expect(created.warehouse).toBe(warehouse)
        expect(created.standards[0]).toBe(dstu)
        expect(created.standards[1]).toMatchObject({ code: "EN 771-1" })
        expect(created.standards[1].id).toBeUndefined()
    })

    it("create: ConflictException, якщо артикул уже зайнятий", async () => {
        materialRepo.exists.mockResolvedValueOnce(true)
        await expect(
            service.create({
                sku: "CEM-PC500-25",
                title: "Дубль",
                price: 1,
                unitOfMeasure: UnitOfMeasure.KG,
                weightPerUnitKg: 1
            })
        ).rejects.toThrow(ConflictException)
        expect(materialRepo.save).not.toHaveBeenCalled()
    })

    it("create: NotFoundException для неіснуючого складу", async () => {
        warehouseRepo.findOneBy.mockResolvedValue(null)
        await expect(
            service.create({
                sku: "SND-01",
                title: "Пісок",
                price: 600,
                unitOfMeasure: UnitOfMeasure.TON,
                weightPerUnitKg: 1000,
                warehouseId: WAREHOUSE_ID
            })
        ).rejects.toThrow(NotFoundException)
    })

    it("findAll: фільтр за кодом стандарту через innerJoin", async () => {
        const qb = fakeQueryBuilder([[buildMaterial()], 21])
        materialRepo.createQueryBuilder.mockReturnValue(qb)

        const page = await service.findAll({
            page: 3,
            limit: 10,
            sortBy: "price",
            order: "ASC",
            standard: "ДСТУ Б В.2.7-46:2010"
        })

        expect(qb.innerJoinAndSelect).toHaveBeenCalledWith("material.standards", "standard")
        expect(qb.andWhere).toHaveBeenCalledWith("LOWER(standard.code) = LOWER(:standard)", {
            standard: "ДСТУ Б В.2.7-46:2010"
        })
        expect(qb.orderBy).toHaveBeenCalledWith("material.price", "ASC")
        expect(qb.skip).toHaveBeenCalledWith(20)
        expect(page.meta).toEqual({ page: 3, limit: 10, total: 21, totalPages: 3 })
    })

    it("findAll: без фільтра стандарти підтягуються leftJoin", async () => {
        const qb = fakeQueryBuilder([[], 0])
        materialRepo.createQueryBuilder.mockReturnValue(qb)
        await service.findAll()
        expect(qb.leftJoinAndSelect).toHaveBeenCalledWith("material.standards", "standard")
        expect(qb.innerJoinAndSelect).not.toHaveBeenCalled()
    })

    it("findOne: підтягує склад, стандарти та паспорт безпеки", async () => {
        materialRepo.findOne.mockResolvedValue(buildMaterial())
        await service.findOne(MATERIAL_ID)
        expect(materialRepo.findOne).toHaveBeenCalledWith({
            where: { id: MATERIAL_ID },
            relations: { warehouse: true, standards: true, safetySheet: true }
        })
    })

    it("findOne: NotFoundException, якщо запису немає", async () => {
        materialRepo.findOne.mockResolvedValue(null)
        await expect(service.findOne("missing")).rejects.toThrow(NotFoundException)
    })

    it("updateStock: зменшення нижче нуля заборонене", async () => {
        materialRepo.findOne.mockResolvedValue(buildMaterial({ stockQuantity: 5 }))
        await expect(
            service.updateStock(MATERIAL_ID, { quantity: 10, operation: "decrease" })
        ).rejects.toThrow(BadRequestException)
        expect(materialRepo.update).not.toHaveBeenCalled()
    })

    it("updateStock: збільшує залишок", async () => {
        materialRepo.findOne.mockResolvedValue(buildMaterial({ stockQuantity: 5 }))
        await service.updateStock(MATERIAL_ID, {
            quantity: 7.5,
            operation: "increase"
        })
        expect(materialRepo.update).toHaveBeenCalledWith(MATERIAL_ID, {
            stockQuantity: 12.5
        })
    })

    it("upsertSafetySheet: створює паспорт для матеріалу без нього", async () => {
        materialRepo.findOne.mockResolvedValue(buildMaterial())
        const sheet = await service.upsertSafetySheet(MATERIAL_ID, {
            hazardClass: 3,
            storageConditions: "Сухе приміщення"
        })
        expect(sheetRepo.create).toHaveBeenCalledWith({
            material: { id: MATERIAL_ID }
        })
        expect(sheet).toMatchObject({ hazardClass: 3, firstAidMeasures: null })
    })

    it("getSafetySheet: NotFoundException, якщо паспорта немає", async () => {
        materialRepo.findOne.mockResolvedValue(buildMaterial())
        await expect(service.getSafetySheet(MATERIAL_ID)).rejects.toThrow(NotFoundException)
    })

    it("remove: м’яке видалення", async () => {
        materialRepo.findOne.mockResolvedValue(buildMaterial())
        await service.remove(MATERIAL_ID)
        expect(materialRepo.softDelete).toHaveBeenCalledWith(MATERIAL_ID)
    })
})
