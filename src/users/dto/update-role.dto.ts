import { IsEnum } from "class-validator"
import { Role } from "../entities/role.enum.js"

export class UpdateRoleDto {
    @IsEnum(Role, { message: "Роль має бути ADMIN, SUPPLIER або BUILDER" })
    role: Role
}
