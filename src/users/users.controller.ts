import { Body, Controller, Get, Param, ParseUUIDPipe, Patch } from "@nestjs/common"
import { UsersService } from "./users.service.js"
import { UpdateRoleDto } from "./dto/update-role.dto.js"
import { Roles } from "../auth/decorators/roles.decorator.js"
import { Role } from "./entities/role.enum.js"

// тільки для адміна
@Controller("users")
@Roles(Role.ADMIN)
export class UsersController {
    constructor(private usersService: UsersService) {}

    @Get()
    findAll() {
        return this.usersService.findAll()
    }

    @Patch(":id/role")
    updateRole(@Param("id", ParseUUIDPipe) id: string, @Body() dto: UpdateRoleDto) {
        return this.usersService.updateRole(id, dto.role)
    }
}
