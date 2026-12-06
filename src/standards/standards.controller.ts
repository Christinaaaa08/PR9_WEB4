import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseUUIDPipe,
    Post
} from "@nestjs/common"
import { StandardsService } from "./standards.service.js"
import { CreateStandardDto } from "./dto/create-standard.dto.js"
import { Roles } from "../auth/decorators/roles.decorator.js"
import { Role } from "../users/entities/role.enum.js"

@Controller("standards")
export class StandardsController {
    constructor(private standardsService: StandardsService) {}

    @Get()
    @Roles(Role.ADMIN, Role.SUPPLIER, Role.BUILDER)
    findAll() {
        return this.standardsService.findAll()
    }

    @Get(":id")
    @Roles(Role.ADMIN, Role.SUPPLIER, Role.BUILDER)
    findOne(@Param("id", ParseUUIDPipe) id: string) {
        return this.standardsService.findOne(id)
    }

    @Post()
    @Roles(Role.ADMIN, Role.SUPPLIER)
    @HttpCode(HttpStatus.CREATED)
    create(@Body() dto: CreateStandardDto) {
        return this.standardsService.create(dto)
    }

    @Delete(":id")
    @Roles(Role.ADMIN)
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param("id", ParseUUIDPipe) id: string) {
        await this.standardsService.remove(id)
    }
}
