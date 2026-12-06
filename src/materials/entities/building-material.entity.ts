import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    JoinTable,
    ManyToMany,
    ManyToOne,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from "typeorm"
import type { Relation } from "typeorm"
import { UnitOfMeasure } from "./unit-of-measure.enum.js"
import { WarehouseEntity } from "../../warehouses/entities/warehouse.entity.js"
import { StandardEntity } from "../../standards/entities/standard.entity.js"
import { SafetySheetEntity } from "../../safety-sheets/entities/safety-sheet.entity.js"
import { numericColumn } from "../../common/transformers/decimal.transformer.js"

@Entity("building_materials")
export class BuildingMaterialEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string

    @Column({ type: "varchar", length: 32, unique: true })
    sku: string

    @Column({ type: "varchar", length: 150 })
    title: string

    @Column({ type: "varchar", length: 180, unique: true })
    slug: string

    @Column({ type: "decimal", precision: 10, scale: 2, transformer: numericColumn })
    price: number

    @Column({ type: "enum", enum: UnitOfMeasure })
    unitOfMeasure: UnitOfMeasure

    @Column({ type: "decimal", precision: 12, scale: 2, default: 0, transformer: numericColumn })
    stockQuantity: number

    @Column({ type: "decimal", precision: 8, scale: 2, transformer: numericColumn })
    weightPerUnitKg: number

    @Column({ type: "boolean", default: false })
    isHeavyCargo: boolean

    // багато матеріалів -> один склад
    @ManyToOne(() => WarehouseEntity, warehouse => warehouse.materials, {
        nullable: true,
        onDelete: "SET NULL"
    })
    @JoinColumn({ name: "warehouse_id" })
    warehouse: Relation<WarehouseEntity> | null

    // матеріал може мати багато стандартів, стандарт - багато матеріалів
    @ManyToMany(() => StandardEntity, standard => standard.materials, { cascade: true })
    @JoinTable({
        name: "material_standards",
        joinColumn: { name: "material_id", referencedColumnName: "id" },
        inverseJoinColumn: { name: "standard_id", referencedColumnName: "id" }
    })
    standards: StandardEntity[]

    // паспорт безпеки 1 до 1
    @OneToOne(() => SafetySheetEntity, sheet => sheet.material)
    safetySheet: Relation<SafetySheetEntity> | null

    @CreateDateColumn({ type: "timestamp with time zone" })
    createdAt: Date

    @UpdateDateColumn({ type: "timestamp with time zone" })
    updatedAt: Date

    @DeleteDateColumn({ type: "timestamp with time zone", nullable: true })
    deletedAt: Date | null
}
