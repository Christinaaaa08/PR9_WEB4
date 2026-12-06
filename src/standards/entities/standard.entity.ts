import { Column, CreateDateColumn, Entity, ManyToMany, PrimaryGeneratedColumn } from "typeorm"
import { BuildingMaterialEntity } from "../../materials/entities/building-material.entity.js"

@Entity("standards")
export class StandardEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string

    @Column({ type: "varchar", length: 60, unique: true })
    code: string

    @Column({ type: "text", nullable: true })
    title: string | null

    @ManyToMany(() => BuildingMaterialEntity, material => material.standards)
    materials: BuildingMaterialEntity[]

    @CreateDateColumn({ type: "timestamp with time zone" })
    createdAt: Date
}
