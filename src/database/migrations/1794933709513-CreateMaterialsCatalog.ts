import { MigrationInterface, QueryRunner } from "typeorm"

export class CreateMaterialsCatalog1794933709513 implements MigrationInterface {
    name = "CreateMaterialsCatalog1794933709513"

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `CREATE TABLE "warehouses" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "name" character varying(100) NOT NULL, "city" character varying(80) NOT NULL, "address" text, "capacityTons" integer, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_be9dd3cc2931f11f7440f2eeb19" UNIQUE ("name"), CONSTRAINT "PK_56ae21ee2432b2270b48867e4be" PRIMARY KEY ("id"))`
        )
        await queryRunner.query(
            `CREATE TABLE "standards" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "code" character varying(60) NOT NULL, "title" text, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_f6fcd359dfad9fb4da88b1cb428" UNIQUE ("code"), CONSTRAINT "PK_cb084ce5e29cc74efe0befbefa8" PRIMARY KEY ("id"))`
        )
        await queryRunner.query(
            `CREATE TABLE "safety_sheets" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "hazardClass" smallint NOT NULL, "storageConditions" text NOT NULL, "firstAidMeasures" text, "validUntil" date, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "material_id" uuid, CONSTRAINT "REL_ed26719a30076ed03a061dd64e" UNIQUE ("material_id"), CONSTRAINT "PK_8a111dffdce7a8c3310c8a6f86d" PRIMARY KEY ("id"))`
        )
        await queryRunner.query(
            `CREATE TYPE "public"."building_materials_unitofmeasure_enum" AS ENUM('kg', 't', 'm', 'm2', 'm3', 'l', 'pcs')`
        )
        await queryRunner.query(
            `CREATE TABLE "building_materials" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "sku" character varying(32) NOT NULL, "title" character varying(150) NOT NULL, "slug" character varying(180) NOT NULL, "price" numeric(10,2) NOT NULL, "unitOfMeasure" "public"."building_materials_unitofmeasure_enum" NOT NULL, "stockQuantity" numeric(12,2) NOT NULL DEFAULT '0', "weightPerUnitKg" numeric(8,2) NOT NULL, "isHeavyCargo" boolean NOT NULL DEFAULT false, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, "warehouse_id" uuid, CONSTRAINT "UQ_cf9edc6c2cbcde8fd42c9d43533" UNIQUE ("sku"), CONSTRAINT "UQ_2039cdff5a8d2158d98ea45c8ec" UNIQUE ("slug"), CONSTRAINT "PK_3f8760acea34e1fe9c7cbe601a3" PRIMARY KEY ("id"))`
        )
        await queryRunner.query(
            `CREATE TABLE "material_standards" ("material_id" uuid NOT NULL, "standard_id" uuid NOT NULL, CONSTRAINT "PK_e07286d03c3fd25ce31e4d0620f" PRIMARY KEY ("material_id", "standard_id"))`
        )
        await queryRunner.query(
            `CREATE INDEX "IDX_0088bf3e183c352025bfb40b7d" ON "material_standards"  ("material_id") `
        )
        await queryRunner.query(
            `CREATE INDEX "IDX_87850cca26e8ca1f73f4e4aa58" ON "material_standards"  ("standard_id") `
        )
        await queryRunner.query(
            `ALTER TABLE "safety_sheets" ADD CONSTRAINT "FK_ed26719a30076ed03a061dd64ef" FOREIGN KEY ("material_id") REFERENCES "building_materials"("id") ON DELETE CASCADE ON UPDATE NO ACTION`
        )
        await queryRunner.query(
            `ALTER TABLE "building_materials" ADD CONSTRAINT "FK_73863ccecbce5a91858894b57f3" FOREIGN KEY ("warehouse_id") REFERENCES "warehouses"("id") ON DELETE SET NULL ON UPDATE NO ACTION`
        )
        await queryRunner.query(
            `ALTER TABLE "material_standards" ADD CONSTRAINT "FK_0088bf3e183c352025bfb40b7d3" FOREIGN KEY ("material_id") REFERENCES "building_materials"("id") ON DELETE CASCADE ON UPDATE CASCADE`
        )
        await queryRunner.query(
            `ALTER TABLE "material_standards" ADD CONSTRAINT "FK_87850cca26e8ca1f73f4e4aa587" FOREIGN KEY ("standard_id") REFERENCES "standards"("id") ON DELETE CASCADE ON UPDATE CASCADE`
        )
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `ALTER TABLE "material_standards" DROP CONSTRAINT "FK_87850cca26e8ca1f73f4e4aa587"`
        )
        await queryRunner.query(
            `ALTER TABLE "material_standards" DROP CONSTRAINT "FK_0088bf3e183c352025bfb40b7d3"`
        )
        await queryRunner.query(
            `ALTER TABLE "building_materials" DROP CONSTRAINT "FK_73863ccecbce5a91858894b57f3"`
        )
        await queryRunner.query(
            `ALTER TABLE "safety_sheets" DROP CONSTRAINT "FK_ed26719a30076ed03a061dd64ef"`
        )
        await queryRunner.query(`DROP INDEX "public"."IDX_87850cca26e8ca1f73f4e4aa58"`)
        await queryRunner.query(`DROP INDEX "public"."IDX_0088bf3e183c352025bfb40b7d"`)
        await queryRunner.query(`DROP TABLE "material_standards"`)
        await queryRunner.query(`DROP TABLE "building_materials"`)
        await queryRunner.query(`DROP TYPE "public"."building_materials_unitofmeasure_enum"`)
        await queryRunner.query(`DROP TABLE "safety_sheets"`)
        await queryRunner.query(`DROP TABLE "standards"`)
        await queryRunner.query(`DROP TABLE "warehouses"`)
    }
}
