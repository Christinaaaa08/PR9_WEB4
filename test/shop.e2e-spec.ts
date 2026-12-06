import { Test, TestingModule } from "@nestjs/testing"
import { INestApplication, ValidationPipe } from "@nestjs/common"
import request from "supertest"
import { App } from "supertest/types.js"
import { AppModule } from "./../src/app.module.js"

describe("JWT та ролі ADMIN / SUPPLIER / BUILDER (e2e)", () => {
    let app: INestApplication<App>
    const adminEmail = process.env.ADMIN_EMAIL ?? "admin@materials.local"
    const adminPassword = process.env.ADMIN_PASSWORD ?? "Admin12345"

    beforeAll(async () => {
        process.env.ADMIN_EMAIL = adminEmail
        process.env.ADMIN_PASSWORD = adminPassword
        const moduleRef: TestingModule = await Test.createTestingModule({
            imports: [AppModule]
        }).compile()
        app = moduleRef.createNestApplication()
        app.useGlobalPipes(
            new ValidationPipe({
                whitelist: true,
                forbidNonWhitelisted: true,
                transform: true
            })
        )
        await app.init()
    })

    afterAll(async () => {
        await app.close()
    })

    it("BUILDER переглядає каталог, SUPPLIER оновлює залишки та паспорт", async () => {
        const server = app.getHttpServer()
        const stamp = Date.now()
        const builder = { email: `builder${stamp}@e2e.test`, password: "build123" }
        const supplier = {
            email: `supplier${stamp}@e2e.test`,
            password: "supply45"
        }

        const registered = await request(server).post("/auth/register").send(builder).expect(201)
        expect(registered.body.role).toBe("BUILDER")
        expect(registered.body.passwordHash).toBeUndefined()

        await request(server).post("/auth/register").send(builder).expect(409)
        await request(server).post("/auth/register").send({ email: "wrong", password: "1" }).expect(400)
        await request(server)
            .post("/auth/login")
            .send({ ...builder, password: "nope1234" })
            .expect(401)

        const builderToken = (await request(server).post("/auth/login").send(builder).expect(200)).body
            .accessToken

        const me = await request(server)
            .get("/auth/me")
            .set("Authorization", `Bearer ${builderToken}`)
            .expect(200)
        expect(me.body.email).toBe(builder.email)

        await request(server).get("/materials").expect(401)
        const catalog = await request(server)
            .get("/materials")
            .set("Authorization", `Bearer ${builderToken}`)
            .expect(200)
        expect(catalog.body.meta.total).toBeGreaterThan(0)
        const materialId = catalog.body.data[0].id

        const denied = await request(server)
            .patch(`/materials/${materialId}/stock`)
            .set("Authorization", `Bearer ${builderToken}`)
            .send({ quantity: 1, operation: "increase" })
            .expect(403)
        expect(denied.body.message).toBe("Недостатньо прав для виконання операції")

        const adminToken = (
            await request(server)
                .post("/auth/login")
                .send({ email: adminEmail, password: adminPassword })
                .expect(200)
        ).body.accessToken
        const supplierUser = (await request(server).post("/auth/register").send(supplier).expect(201)).body
        await request(server)
            .patch(`/users/${supplierUser.id}/role`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ role: "SUPPLIER" })
            .expect(200)

        const supplierToken = (await request(server).post("/auth/login").send(supplier).expect(200)).body
            .accessToken

        await request(server)
            .patch(`/materials/${materialId}/stock`)
            .set("Authorization", `Bearer ${supplierToken}`)
            .send({ quantity: 1, operation: "increase" })
            .expect(200)
        await request(server)
            .put(`/materials/${materialId}/safety-sheet`)
            .set("Authorization", `Bearer ${supplierToken}`)
            .send({ hazardClass: 2, storageConditions: "Окреме приміщення" })
            .expect(200)
        await request(server)
            .delete(`/materials/${materialId}`)
            .set("Authorization", `Bearer ${supplierToken}`)
            .expect(403)
        await request(server).get("/users").set("Authorization", `Bearer ${supplierToken}`).expect(403)
    })
})
