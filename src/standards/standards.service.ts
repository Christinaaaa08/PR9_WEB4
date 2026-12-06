import { ConflictException, Injectable, NotFoundException } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import { StandardEntity } from "./entities/standard.entity.js"
import { CreateStandardDto } from "./dto/create-standard.dto.js"

@Injectable()
export class StandardsService {
    constructor(
        @InjectRepository(StandardEntity)
        private standardRepo: Repository<StandardEntity>
    ) {}

    findAll() {
        return this.standardRepo.find({ order: { code: "ASC" } })
    }

    async findOne(id: string) {
        const standard = await this.standardRepo.findOne({
            where: { id },
            relations: { materials: true }
        })
        if (!standard) {
            throw new NotFoundException(`Стандарт з ID ${id} не знайдено`)
        }
        return standard
    }

    async create(dto: CreateStandardDto) {
        // перевірка без врахування регістру
        const exists = await this.standardRepo
            .createQueryBuilder("standard")
            .where("LOWER(standard.code) = LOWER(:code)", { code: dto.code })
            .getExists()
        if (exists) {
            throw new ConflictException(`Стандарт ${dto.code} вже є`)
        }
        return this.standardRepo.save(this.standardRepo.create(dto))
    }

    async remove(id: string) {
        const result = await this.standardRepo.delete(id)
        if (result.affected === 0) {
            throw new NotFoundException(`Стандарт з ID ${id} не знайдено`)
        }
    }
}
