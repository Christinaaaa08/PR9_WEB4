import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseUUIDPipe,
    Patch,
    Post
} from "@nestjs/common"
import { WarehousesService } from "./warehouses.service.js"
import { CreateWarehouseDto } from "./dto/create-warehouse.dto.js"
import { UpdateWarehouseDto } from "./dto/update-warehouse.dto.js"
import { Roles } from "../auth/decorators/roles.decorator.js"
import { Role } from "../users/entities/role.enum.js"

@Controller("warehouses")
export class WarehousesController {
    constructor(private warehousesService: WarehousesService) {}

    @Get()
    @Roles(Role.ADMIN, Role.SUPPLIER, Role.BUILDER)
    findAll() {
        return this.warehousesService.findAll()
    }

    @Get(":id")
    @Roles(Role.ADMIN, Role.SUPPLIER, Role.BUILDER)
    findOne(@Param("id", ParseUUIDPipe) id: string) {
        return this.warehousesService.findOne(id)
    }

    @Post()
    @Roles(Role.ADMIN)
    @HttpCode(HttpStatus.CREATED)
    create(@Body() dto: CreateWarehouseDto) {
        return this.warehousesService.create(dto)
    }

    @Patch(":id")
    @Roles(Role.ADMIN)
    update(@Param("id", ParseUUIDPipe) id: string, @Body() dto: UpdateWarehouseDto) {
        return this.warehousesService.update(id, dto)
    }

    @Delete(":id")
    @Roles(Role.ADMIN)
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param("id", ParseUUIDPipe) id: string) {
        await this.warehousesService.remove(id)
    }
}
