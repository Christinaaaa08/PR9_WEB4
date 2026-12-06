import { IsEmail, IsString, Matches, MaxLength, MinLength } from "class-validator"

export class RegisterDto {
    @IsEmail({}, { message: "Некоректний email" })
    email: string

    @IsString()
    @MinLength(6, { message: "Пароль має бути мінімум 6 символів" })
    @MaxLength(72)
    @Matches(/(?=.*[A-Za-zА-Яа-яІіЇїЄєҐґ])(?=.*\d)/, {
        message: "Пароль має містити хоча б одну літеру та одну цифру"
    })
    password: string
}
