import { IsIn, IsNumber, IsOptional, Min } from "class-validator"

export class UpdateStockDto {
    @IsNumber({}, { message: "Кількість має бути числом" })
    @Min(0, { message: "Кількість не може бути від`ємною" })
    quantity: number

    // set - встановити, increase - додати, decrease - відняти
    @IsOptional()
    @IsIn(["set", "increase", "decrease"])
    operation?: "set" | "increase" | "decrease"
}
