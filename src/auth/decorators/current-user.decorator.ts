import { createParamDecorator, ExecutionContext } from "@nestjs/common"

// дістає користувача з request (його туди кладе JwtStrategy)
export const CurrentUser = createParamDecorator((key: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest()
    const user = request.user
    if (!key) {
        return user
    }
    return user ? user[key] : undefined
})
