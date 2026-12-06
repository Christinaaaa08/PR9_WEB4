import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common"
import { TypeOrmModule } from "@nestjs/typeorm"
import { createObserveModule } from "@nestjs/observe"
import { AppController } from "./app.controller.js"
import { AppService } from "./app.service.js"
import { MaterialsModule } from "./materials/materials.module.js"
import { WarehousesModule } from "./warehouses/warehouses.module.js"
import { StandardsModule } from "./standards/standards.module.js"
import { UsersModule } from "./users/users.module.js"
import { AuthModule } from "./auth/auth.module.js"
import { OrdersModule } from "./orders/orders.module.js"
import { SharedModule } from "./shared/shared.module.js"
import { HttpLoggingMiddleware } from "./common/middleware/http-logger.middleware.js"
import { databaseOptions } from "./database/database.options.js"

export const { ObserveModule, ObserveInstrument } = createObserveModule()

@Module({
    imports: [
        ObserveModule.forRoot({
            appKey: "YOUR_APP_KEY",
            appSecret: "YOUR_APP_SECRET",
            serviceId: "building-materials"
        }),
        TypeOrmModule.forRoot({
            ...databaseOptions,
            autoLoadEntities: true,
            synchronize: false,
            logging: process.env.DB_LOGGING === "true"
        }),
        SharedModule,
        UsersModule,
        AuthModule,
        WarehousesModule,
        StandardsModule,
        MaterialsModule,
        OrdersModule
    ],
    controllers: [AppController],
    providers: [AppService]
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer.apply(HttpLoggingMiddleware).forRoutes("*")
    }
}
