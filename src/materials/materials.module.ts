import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { MaterialsController } from "./materials.controller.js"
import { MaterialsService } from "./materials.service.js"
import { BuildingMaterialEntity } from "./entities/building-material.entity.js"
import { WarehouseEntity } from "../warehouses/entities/warehouse.entity.js"
import { StandardEntity } from "../standards/entities/standard.entity.js"
import { SafetySheetEntity } from "../safety-sheets/entities/safety-sheet.entity.js"
import { SharedModule } from "../shared/shared.module.js"

@Module({
    imports: [
        TypeOrmModule.forFeature([
            BuildingMaterialEntity,
            WarehouseEntity,
            StandardEntity,
            SafetySheetEntity
        ]),
        SharedModule
    ],
    controllers: [MaterialsController],
    providers: [MaterialsService],
    exports: [MaterialsService]
})
export class MaterialsModule {}
