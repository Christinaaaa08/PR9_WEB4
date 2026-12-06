import { Body, Controller, Get, HttpCode, HttpStatus, Post } from "@nestjs/common"
import { AuthService } from "./auth.service.js"
import { RegisterDto } from "./dto/register.dto.js"
import { LoginDto } from "./dto/login.dto.js"
import { Public } from "./decorators/public.decorator.js"
import { CurrentUser } from "./decorators/current-user.decorator.js"

@Controller("auth")
export class AuthController {
    constructor(private authService: AuthService) {}

    @Public()
    @Post("register")
    @HttpCode(HttpStatus.CREATED)
    register(@Body() dto: RegisterDto) {
        return this.authService.register(dto)
    }

    @Public()
    @Post("login")
    @HttpCode(HttpStatus.OK)
    login(@Body() dto: LoginDto) {
        return this.authService.login(dto)
    }

    // інформація про поточного користувача
    @Get("me")
    me(@CurrentUser("id") userId: string) {
        return this.authService.me(userId)
    }
}
