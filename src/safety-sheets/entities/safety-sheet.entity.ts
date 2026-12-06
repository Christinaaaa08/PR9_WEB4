import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from "typeorm"
import type { Relation } from "typeorm"
import { BuildingMaterialEntity } from "../../materials/entities/building-material.entity.js"

@Entity("safety_sheets")
export class SafetySheetEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string

    @Column({ type: "smallint" })
    hazardClass: number

    @Column({ type: "text" })
    storageConditions: string

    @Column({ type: "text", nullable: true })
    firstAidMeasures: string | null

    @Column({ type: "date", nullable: true })
    validUntil: string | null

    @OneToOne(() => BuildingMaterialEntity, material => material.safetySheet, {
        onDelete: "CASCADE"
    })
    @JoinColumn({ name: "material_id" })
    material: Relation<BuildingMaterialEntity>

    @CreateDateColumn({ type: "timestamp with time zone" })
    createdAt: Date

    @UpdateDateColumn({ type: "timestamp with time zone" })
    updatedAt: Date
}
