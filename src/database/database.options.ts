// спільні налаштування для app.module і для data-source (міграції)
export const databaseOptions = {
    type: "postgres" as const,
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 5432),
    username: process.env.DB_USER || "materials",
    password: process.env.DB_PASSWORD || "materials_pass",
    database: process.env.DB_NAME || "building_materials",
    uuidExtension: "pgcrypto" as const,
    synchronize: false
}
