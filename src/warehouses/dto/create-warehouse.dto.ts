import { IsInt, IsNotEmpty, IsOptional, IsPositive, IsString, MaxLength } from "class-validator"

export class CreateWarehouseDto {
    @IsString()
    @IsNotEmpty({ message: "Назва складу не може бути порожньою" })
    @MaxLength(100)
    name: string

    @IsString()
    @IsNotEmpty({ message: "Місто не може бути порожнім" })
    @MaxLength(80)
    city: string

    @IsOptional()
    @IsString()
    address?: string

    @IsOptional()
    @IsInt()
    @IsPositive()
    capacityTons?: number
}
