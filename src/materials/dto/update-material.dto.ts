import { Transform } from "class-transformer"
import {
    ArrayMaxSize,
    IsArray,
    IsBoolean,
    IsEnum,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsPositive,
    IsString,
    IsUUID,
    Matches,
    MaxLength,
    Min,
    ValidateIf
} from "class-validator"
import { UnitOfMeasure } from "../entities/unit-of-measure.enum.js"

export class UpdateMaterialDto {
    @IsOptional()
    @Transform(({ value }) => (typeof value === "string" ? value.toUpperCase() : value))
    @IsString()
    @IsNotEmpty({ message: "Артикул не може бути порожнім" })
    @Matches(/^[A-Z0-9][A-Z0-9-]{2,31}$/, {
        message: "Артикул: 3-32 символи, великі латинські букви, цифри, дефіс"
    })
    sku?: string

    @IsOptional()
    @IsString()
    @IsNotEmpty({ message: "Назва матеріалу не може бути порожньою" })
    @MaxLength(150)
    title?: string

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 }, { message: "Ціна має бути числом" })
    @IsPositive({ message: "Ціна має бути додатною" })
    price?: number

    @IsOptional()
    @IsEnum(UnitOfMeasure, { message: "Некоректна одиниця виміру" })
    unitOfMeasure?: UnitOfMeasure

    @IsOptional()
    @IsNumber()
    @Min(0, { message: "Залишок не може бути від`ємним" })
    stockQuantity?: number

    @IsOptional()
    @IsNumber()
    @IsPositive({ message: "Вага має бути більше 0" })
    weightPerUnitKg?: number

    @IsOptional()
    @IsBoolean()
    isHeavyCargo?: boolean

    // null - відв'язати від складу
    @ValidateIf((obj, value) => value !== undefined && value !== null)
    @IsUUID()
    warehouseId?: string | null

    @IsOptional()
    @IsArray()
    @ArrayMaxSize(10)
    @IsString({ each: true })
    @IsNotEmpty({ each: true })
    standards?: string[]
}
