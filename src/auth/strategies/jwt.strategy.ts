import { Injectable } from "@nestjs/common"
import { PassportStrategy } from "@nestjs/passport"
import { ExtractJwt, Strategy } from "passport-jwt"
import { JwtPayload } from "../jwt-payload.interface.js"
import { jwtAccessSecret } from "../auth.constants.js"

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor() {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: jwtAccessSecret(),
            ignoreExpiration: false
        })
    }

    validate(payload: JwtPayload) {
        return { id: payload.sub, email: payload.email, role: payload.role }
    }
}
