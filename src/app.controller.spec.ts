import { Test, TestingModule } from "@nestjs/testing"
import { AppController } from "./app.controller.js"
import { AppService } from "./app.service.js"

describe("AppController", () => {
    let appController: AppController

    beforeEach(async () => {
        const moduleRef: TestingModule = await Test.createTestingModule({
            controllers: [AppController],
            providers: [AppService]
        }).compile()

        appController = moduleRef.get(AppController)
    })

    it("повертає статус сервісу", () => {
        expect(appController.getStatus()).toEqual({
            service: "building-materials-api",
            status: "ok"
        })
    })
})
