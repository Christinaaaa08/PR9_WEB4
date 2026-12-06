import { Role } from "../users/entities/role.enum.js"

// що лежить всередині токена
export interface JwtPayload {
    sub: string
    email: string
    role: Role
}

// що лежить в request.user
export interface AuthUser {
    id: string
    email: string
    role: Role
}
