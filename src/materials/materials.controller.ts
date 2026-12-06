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
    Post,
    Put,
    Query
} from "@nestjs/common"
import { MaterialsService } from "./materials.service.js"
import { CreateMaterialDto } from "./dto/create-material.dto.js"
import { UpdateMaterialDto } from "./dto/update-material.dto.js"
import { QueryMaterialsDto } from "./dto/query-materials.dto.js"
import { UpdateStockDto } from "./dto/update-stock.dto.js"
import { UpsertSafetySheetDto } from "../safety-sheets/dto/upsert-safety-sheet.dto.js"
import { Roles } from "../auth/decorators/roles.decorator.js"
import { Role } from "../users/entities/role.enum.js"

@Controller("materials")
export class MaterialsController {
    constructor(private materialsService: MaterialsService) {}

    // GET /materials?standard=ДСТУ...&page=1&limit=10
    @Get()
    @Roles(Role.ADMIN, Role.SUPPLIER, Role.BUILDER)
    findAll(@Query() query: QueryMaterialsDto) {
        return this.materialsService.findAll(query)
    }

    @Get("deleted")
    @Roles(Role.ADMIN)
    findDeleted() {
        return this.materialsService.findDeleted()
    }

    @Get("slug/:slug")
    @Roles(Role.ADMIN, Role.SUPPLIER, Role.BUILDER)
    findBySlug(@Param("slug") slug: string) {
        return this.materialsService.findBySlug(slug)
    }

    @Get(":id")
    @Roles(Role.ADMIN, Role.SUPPLIER, Role.BUILDER)
    findOne(@Param("id", ParseUUIDPipe) id: string) {
        return this.materialsService.findOne(id)
    }

    @Get(":id/safety-sheet")
    @Roles(Role.ADMIN, Role.SUPPLIER, Role.BUILDER)
    getSafetySheet(@Param("id", ParseUUIDPipe) id: string) {
        return this.materialsService.getSafetySheet(id)
    }

    @Post()
    @Roles(Role.ADMIN, Role.SUPPLIER)
    @HttpCode(HttpStatus.CREATED)
    create(@Body() dto: CreateMaterialDto) {
        return this.materialsService.create(dto)
    }

    @Patch(":id/restore")
    @Roles(Role.ADMIN)
    restore(@Param("id", ParseUUIDPipe) id: string) {
        return this.materialsService.restore(id)
    }

    @Patch(":id/stock")
    @Roles(Role.ADMIN, Role.SUPPLIER)
    updateStock(@Param("id", ParseUUIDPipe) id: string, @Body() dto: UpdateStockDto) {
        return this.materialsService.updateStock(id, dto)
    }

    @Put(":id/safety-sheet")
    @Roles(Role.ADMIN, Role.SUPPLIER)
    upsertSafetySheet(@Param("id", ParseUUIDPipe) id: string, @Body() dto: UpsertSafetySheetDto) {
        return this.materialsService.upsertSafetySheet(id, dto)
    }

    @Patch(":id")
    @Roles(Role.ADMIN, Role.SUPPLIER)
    update(@Param("id", ParseUUIDPipe) id: string, @Body() dto: UpdateMaterialDto) {
        return this.materialsService.update(id, dto)
    }

    @Put(":id")
    @Roles(Role.ADMIN, Role.SUPPLIER)
    replace(@Param("id", ParseUUIDPipe) id: string, @Body() dto: UpdateMaterialDto) {
        return this.materialsService.update(id, dto)
    }

    @Delete(":id")
    @Roles(Role.ADMIN)
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param("id", ParseUUIDPipe) id: string) {
        await this.materialsService.remove(id)
    }
}
