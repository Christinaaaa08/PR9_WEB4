import { Test, TestingModule } from "@nestjs/testing"
import { SlugService } from "./slug.service.js"

describe("SlugService", () => {
    let service: SlugService

    beforeEach(async () => {
        const moduleRef: TestingModule = await Test.createTestingModule({
            providers: [SlugService]
        }).compile()

        service = moduleRef.get(SlugService)
    })

    it("створюється", () => {
        expect(service).toBeDefined()
    })

    it("латиниця перетворюється в slug", () => {
        expect(service.generateSlug("OSB Board 12 mm")).toBe("osb-board-12-mm")
    })

    it("транслітерує українську назву", () => {
        expect(service.generateSlug("Цегла керамічна повнотіла")).toBe("tsehla-keramichna-povnotila")
    })

    it("прибирає спецсимволи та апостроф", () => {
        expect(service.generateSlug("Пінобетон & м’яка суміш!")).toBe("pinobeton-myaka-sumish")
    })

    it("стискає пробіли та дефіси", () => {
        expect(service.generateSlug("  Клей   для плитки --- №5  ")).toBe("klei-dlya-plytky-5")
    })

    it("порожній рядок дає порожній slug", () => {
        expect(service.generateSlug("")).toBe("")
    })
})
