import { IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator"

export class CreateStandardDto {
    @IsString()
    @IsNotEmpty({ message: "Код стандарту не може бути порожнім" })
    @MaxLength(60)
    code: string

    @IsOptional()
    @IsString()
    title?: string
}
