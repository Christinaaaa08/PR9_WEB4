import { Test, TestingModule } from "@nestjs/testing"
import { MaterialsController } from "./materials.controller.js"
import { MaterialsService } from "./materials.service.js"

describe("MaterialsController", () => {
    let controller: MaterialsController
    const service = {
        findAll: vi.fn(),
        findOne: vi.fn(),
        findDeleted: vi.fn(),
        findBySlug: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        updateStock: vi.fn(),
        getSafetySheet: vi.fn(),
        upsertSafetySheet: vi.fn(),
        remove: vi.fn(),
        restore: vi.fn()
    }

    beforeEach(async () => {
        vi.clearAllMocks()
        const moduleRef: TestingModule = await Test.createTestingModule({
            controllers: [MaterialsController],
            providers: [{ provide: MaterialsService, useValue: service }]
        }).compile()
        controller = moduleRef.get(MaterialsController)
    })

    it("findAll передає параметри запиту сервісу", async () => {
        const page = {
            data: [],
            meta: { page: 1, limit: 5, total: 0, totalPages: 0 }
        }
        service.findAll.mockResolvedValue(page)
        const query = { page: 1, limit: 5, sortBy: "sku", order: "ASC" } as const
        await expect(controller.findAll(query)).resolves.toBe(page)
        expect(service.findAll).toHaveBeenCalledWith(query)
    })

    it("updateStock делегує сервісу", async () => {
        service.updateStock.mockResolvedValue({ id: "m1", stockQuantity: 40 })
        await controller.updateStock("m1", { quantity: 40 })
        expect(service.updateStock).toHaveBeenCalledWith("m1", { quantity: 40 })
    })

    it("remove і restore делегують сервісу", async () => {
        service.restore.mockResolvedValue({ id: "m1" })
        await controller.remove("m1")
        await expect(controller.restore("m1")).resolves.toEqual({ id: "m1" })
        expect(service.remove).toHaveBeenCalledWith("m1")
    })
})
