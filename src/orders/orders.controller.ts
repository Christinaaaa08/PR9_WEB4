import { Body, Controller, ForbiddenException, Get, HttpCode, HttpStatus, Param, Post } from "@nestjs/common"
import { OrdersService } from "./orders.service.js"
import { CreateOrderDto } from "./dto/create-order.dto.js"
import { CurrentUser } from "../auth/decorators/current-user.decorator.js"
import { Roles } from "../auth/decorators/roles.decorator.js"
import { Role } from "../users/entities/role.enum.js"
import type { AuthUser } from "../auth/jwt-payload.interface.js"

@Controller("orders")
export class OrdersController {
    constructor(private ordersService: OrdersService) {}

    @Get()
    @Roles(Role.ADMIN)
    findAll() {
        return this.ordersService.findAll()
    }

    // своє замовлення може дивитись власник або адмін
    @Get(":id")
    findOne(@Param("id") id: string, @CurrentUser() user: AuthUser) {
        const order = this.ordersService.findOne(id)
        if (order.customerId !== user.id && user.role !== Role.ADMIN) {
            throw new ForbiddenException("Недостатньо прав для виконання операції")
        }
        return order
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    createOrder(@Body() dto: CreateOrderDto, @CurrentUser("id") customerId: string) {
        return this.ordersService.createOrder(dto, customerId)
    }
}
