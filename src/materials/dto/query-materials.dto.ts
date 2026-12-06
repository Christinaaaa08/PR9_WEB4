import { Transform, Type } from "class-transformer"
import {
    IsBoolean,
    IsEnum,
    IsIn,
    IsInt,
    IsNumber,
    IsOptional,
    IsString,
    IsUUID,
    Max,
    Min
} from "class-validator"
import { UnitOfMeasure } from "../entities/unit-of-measure.enum.js"

function toBoolean({ value }: { value: any }) {
    if (value === "true" || value === "1") return true
    if (value === "false" || value === "0") return false
    return value
}

export class QueryMaterialsDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page: number = 1

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit: number = 10

    @IsOptional()
    @IsIn(["createdAt", "updatedAt", "title", "sku", "price", "stockQuantity", "weightPerUnitKg"])
    sortBy: string = "createdAt"

    @IsOptional()
    @Transform(({ value }) => (typeof value === "string" ? value.toUpperCase() : value))
    @IsIn(["ASC", "DESC"])
    order: "ASC" | "DESC" = "DESC"

    @IsOptional()
    @IsString()
    search?: string

    @IsOptional()
    @IsEnum(UnitOfMeasure)
    unitOfMeasure?: UnitOfMeasure

    @IsOptional()
    @Transform(toBoolean)
    @IsBoolean()
    isHeavyCargo?: boolean

    @IsOptional()
    @Transform(toBoolean)
    @IsBoolean()
    inStock?: boolean

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    maxPrice?: number

    @IsOptional()
    @IsUUID()
    warehouseId?: string

    // фільтр по коду стандарту (M:N)
    @IsOptional()
    @IsString()
    standard?: string

    @IsOptional()
    @IsUUID()
    standardId?: string
}
