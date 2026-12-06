// секрет і час життя токена беремо з .env
export const jwtAccessSecret = () => process.env.JWT_ACCESS_SECRET || "local-materials-secret"

export const jwtAccessExpiresIn = () => process.env.JWT_ACCESS_EXPIRES_IN || "15m"
