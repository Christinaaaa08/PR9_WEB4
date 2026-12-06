import { ConflictException, Injectable, NotFoundException } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { WarehouseEntity } from "./entities/warehouse.entity.js"
import { CreateWarehouseDto } from "./dto/create-warehouse.dto.js"
import { UpdateWarehouseDto } from "./dto/update-warehouse.dto.js"

@Injectable()
export class WarehousesService {
    constructor(
        @InjectRepository(WarehouseEntity)
        private warehouseRepo: Repository<WarehouseEntity>
    ) {}

    findAll() {
        return this.warehouseRepo.find({ order: { city: "ASC", name: "ASC" } })
    }

    // склад разом з матеріалами (1:M)
    async findOne(id: string) {
        const warehouse = await this.warehouseRepo.findOne({
            where: { id },
            relations: { materials: true },
            order: { materials: { title: "ASC" } }
        })
        if (!warehouse) {
            throw new NotFoundException(`Склад з ID ${id} не знайдено`)
        }
        return warehouse
    }

    async create(dto: CreateWarehouseDto) {
        if (await this.warehouseRepo.existsBy({ name: dto.name })) {
            throw new ConflictException(`Склад ${dto.name} вже існує`)
        }
        const warehouse = this.warehouseRepo.create(dto)
        return this.warehouseRepo.save(warehouse)
    }

    async update(id: string, dto: UpdateWarehouseDto) {
        const warehouse = await this.warehouseRepo.findOneBy({ id })
        if (!warehouse) {
            throw new NotFoundException(`Склад з ID ${id} не знайдено`)
        }
        if (dto.name && dto.name !== warehouse.name) {
            if (await this.warehouseRepo.existsBy({ name: dto.name })) {
                throw new ConflictException(`Склад ${dto.name} вже існує`)
            }
        }
        Object.assign(warehouse, dto)
        return this.warehouseRepo.save(warehouse)
    }

    async remove(id: string) {
        const result = await this.warehouseRepo.delete(id)
        if (result.affected === 0) {
            throw new NotFoundException(`Склад з ID ${id} не знайдено`)
        }
    }
}
