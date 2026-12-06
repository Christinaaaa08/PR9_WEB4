import { Module } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { StandardEntity } from "./entities/standard.entity.js"
import { StandardsService } from "./standards.service.js"
import { StandardsController } from "./standards.controller.js"

@Module({
    imports: [TypeOrmModule.forFeature([StandardEntity])],
    controllers: [StandardsController],
    providers: [StandardsService],
    exports: [StandardsService]
})
export class StandardsModule {}
