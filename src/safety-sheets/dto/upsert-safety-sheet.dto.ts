import { IsDateString, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from "class-validator"

export class UpsertSafetySheetDto {
    @IsInt({ message: "Клас небезпеки має бути цілим числом" })
    @Min(1, { message: "Клас небезпеки має бути від 1 до 4" })
    @Max(4, { message: "Клас небезпеки має бути від 1 до 4" })
    hazardClass: number

    @IsString()
    @IsNotEmpty({ message: "Умови зберігання не можуть бути порожніми" })
    storageConditions: string

    @IsOptional()
    @IsString()
    firstAidMeasures?: string

    @IsOptional()
    @IsDateString({}, { message: "Дата має бути у форматі YYYY-MM-DD" })
    validUntil?: string
}
