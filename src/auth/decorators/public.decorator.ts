import { SetMetadata } from "@nestjs/common"

export const IS_PUBLIC_KEY = "isPublic"

// маршрут без авторизації
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true)
