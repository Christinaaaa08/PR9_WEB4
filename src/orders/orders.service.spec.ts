import { Test, TestingModule } from "@nestjs/testing"
import { BadRequestException, NotFoundException } from "@nestjs/common"
import { OrdersService } from "./orders.service.js"
import { MaterialsService } from "../materials/materials.service.js"
import { STORE_CONFIG } from "../shared/config/app-config.provider.js"
import { FEE_CALCULATOR } from "../shared/config/fee-calculator.provider.js"

const MATERIAL_ID = "5a1c2d3e-4f50-4a61-8b72-93a4b5c6d7e8"

describe("OrdersService", () => {
    let service: OrdersService
    const materialsService = {
        findOne: vi.fn(async (id: string) => {
            if (id !== MATERIAL_ID) throw new NotFoundException()
            return {
                id,
                sku: "GKL-125-WALL",
                title: "Гіпсокартон 12,5 мм",
                price: 190,
                unitOfMeasure: "m2",
                stockQuantity: 50,
                weightPerUnitKg: 8.5
            }
        })
    }

    beforeEach(async () => {
        const moduleRef: TestingModule = await Test.createTestingModule({
            providers: [
                OrdersService,
                { provide: MaterialsService, useValue: materialsService },
                {
                    provide: STORE_CONFIG,
                    useValue: {
                        storeName: "Test",
                        defaultCurrency: "UAH",
                        taxPercent: 20
                    }
                },
                {
                    provide: FEE_CALCULATOR,
                    useValue: { calculateTax: (amount: number) => (amount * 20) / 100 }
                }
            ]
        }).compile()
        service = moduleRef.get(OrdersService)
    })

    it("рахує суму з ПДВ та загальну вагу", async () => {
        const order = await service.createOrder({
            materialId: MATERIAL_ID,
            quantity: 4
        })
        expect(order.subtotal).toBe(760)
        expect(order.vat).toBe(152)
        expect(order.totalAmount).toBe(912)
        expect(order.totalWeightKg).toBe(34)
        expect(service.findOne(order.id)).toEqual(order)
    })

    it("не дозволяє замовити більше, ніж є на складі", async () => {
        await expect(service.createOrder({ materialId: MATERIAL_ID, quantity: 51 })).rejects.toThrow(
            BadRequestException
        )
    })

    it("NotFoundException для неіснуючого матеріалу", async () => {
        await expect(service.createOrder({ materialId: "nope", quantity: 1 })).rejects.toThrow(
            NotFoundException
        )
    })

    it("BadRequestException для нульової кількості", async () => {
        await expect(service.createOrder({ materialId: MATERIAL_ID, quantity: 0 })).rejects.toThrow(
            BadRequestException
        )
    })
})
