import { BadRequestException, Inject, Injectable, NotFoundException, OnModuleInit } from "@nestjs/common"
import { randomUUID } from "node:crypto"
import { MaterialsService } from "../materials/materials.service.js"
import { STORE_CONFIG, type StoreConfig } from "../shared/config/app-config.provider.js"
import { FEE_CALCULATOR, type FeeCalculator } from "../shared/config/fee-calculator.provider.js"
import { CreateOrderDto } from "./dto/create-order.dto.js"
import { Order } from "./entities/order.entity.js"

@Injectable()
export class OrdersService implements OnModuleInit {
    // замовлення поки зберігаються в пам'яті
    private orders: Order[] = []

    constructor(
        private materialsService: MaterialsService,
        @Inject(FEE_CALCULATOR) private feeCalculator: FeeCalculator,
        @Inject(STORE_CONFIG) private storeConfig: StoreConfig
    ) {}

    onModuleInit() {
        console.log("[OrdersService] Модуль замовлень готовий (" + this.storeConfig.storeName + ")")
    }

    findAll() {
        return this.orders
    }

    findOne(id: string) {
        const order = this.orders.find(o => o.id === id)
        if (!order) {
            throw new NotFoundException(`Замовлення з ID ${id} не знайдено`)
        }
        return order
    }

    async createOrder(dto: CreateOrderDto, customerId?: string) {
        if (!dto.materialId) {
            throw new BadRequestException("materialId обов`язковий")
        }
        const quantity = Number(dto.quantity)
        if (isNaN(quantity) || quantity <= 0) {
            throw new BadRequestException("quantity має бути більше 0")
        }

        const material = await this.materialsService.findOne(dto.materialId)
        if (quantity > material.stockQuantity) {
            throw new BadRequestException(
                `На складі тільки ${material.stockQuantity} ${material.unitOfMeasure} матеріалу ${material.title}`
            )
        }

        const subtotal = Math.round(material.price * quantity * 100) / 100
        const vat = this.feeCalculator.calculateTax(subtotal)

        const order: Order = {
            id: randomUUID(),
            materialId: material.id,
            customerId: customerId || null,
            sku: material.sku,
            materialTitle: material.title,
            unitOfMeasure: material.unitOfMeasure,
            unitPrice: material.price,
            quantity: quantity,
            totalWeightKg: Math.round(material.weightPerUnitKg * quantity * 100) / 100,
            subtotal: subtotal,
            vat: vat,
            vatPercent: this.storeConfig.taxPercent,
            totalAmount: Math.round((subtotal + vat) * 100) / 100,
            currency: this.storeConfig.defaultCurrency,
            status: "NEW",
            createdAt: new Date().toISOString()
        }

        this.orders.push(order)
        console.log(
            `Замовлення ${order.id}: ${material.sku} x ${quantity}, сума ${order.totalAmount} ${order.currency}`
        )
        return order
    }
}
