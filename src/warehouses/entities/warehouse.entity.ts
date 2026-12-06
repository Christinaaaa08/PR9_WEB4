import {
    Column,
    CreateDateColumn,
    Entity,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from "typeorm"
import { BuildingMaterialEntity } from "../../materials/entities/building-material.entity.js"

@Entity("warehouses")
export class WarehouseEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string

    @Column({ type: "varchar", length: 100, unique: true })
    name: string

    @Column({ type: "varchar", length: 80 })
    city: string

    @Column({ type: "text", nullable: true })
    address: string | null

    @Column({ type: "integer", nullable: true })
    capacityTons: number | null

    @OneToMany(() => BuildingMaterialEntity, material => material.warehouse)
    materials: BuildingMaterialEntity[]

    @CreateDateColumn({ type: "timestamp with time zone" })
    createdAt: Date

    @UpdateDateColumn({ type: "timestamp with time zone" })
    updatedAt: Date
}
