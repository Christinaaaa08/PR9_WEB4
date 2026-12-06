import { IsNumber, IsPositive, IsUUID } from "class-validator"

export class CreateOrderDto {
    @IsUUID()
    materialId: string

    @IsNumber()
    @IsPositive()
    quantity: number
}
