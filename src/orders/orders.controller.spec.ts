import { Test, TestingModule } from "@nestjs/testing"
import { ForbiddenException } from "@nestjs/common"
import { OrdersController } from "./orders.controller.js"
import { OrdersService } from "./orders.service.js"
import { Role } from "../users/entities/role.enum.js"

describe("OrdersController", () => {
    let controller: OrdersController
    const service = {
        findAll: vi.fn(() => []),
        findOne: vi.fn(() => ({ id: "ord-1", customerId: "u1" })),
        createOrder: vi.fn(async (dto, customerId) => ({
            id: "ord-1",
            customerId,
            ...dto
        }))
    }

    beforeEach(async () => {
        const moduleRef: TestingModule = await Test.createTestingModule({
            controllers: [OrdersController],
            providers: [{ provide: OrdersService, useValue: service }]
        }).compile()
        controller = moduleRef.get(OrdersController)
    })

    it("findAll повертає список", () => {
        expect(controller.findAll()).toEqual([])
    })

    it("createOrder додає id поточного користувача", async () => {
        await expect(controller.createOrder({ materialId: "m1", quantity: 2 }, "u1")).resolves.toMatchObject({
            materialId: "m1",
            customerId: "u1"
        })
    })

    it("findOne: будівельник бачить власне замовлення", () => {
        expect(
            controller.findOne("ord-1", {
                id: "u1",
                email: "b@site.ua",
                role: Role.BUILDER
            })
        ).toMatchObject({ id: "ord-1" })
    })

    it("findOne: чуже замовлення відкрите лише для ADMIN", () => {
        expect(() =>
            controller.findOne("ord-1", {
                id: "u2",
                email: "s@site.ua",
                role: Role.SUPPLIER
            })
        ).toThrow(ForbiddenException)
        expect(
            controller.findOne("ord-1", {
                id: "u3",
                email: "a@site.ua",
                role: Role.ADMIN
            })
        ).toMatchObject({ id: "ord-1" })
    })
})
