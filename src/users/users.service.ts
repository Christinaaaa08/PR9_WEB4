import { ConflictException, Injectable, NotFoundException, OnApplicationBootstrap } from "@nestjs/common"
import { InjectRepository } from "@nestjs/typeorm"
import { Repository } from "typeorm"
import * as bcrypt from "bcrypt"
import { UserEntity } from "./entities/user.entity.js"
import { Role } from "./entities/role.enum.js"

@Injectable()
export class UsersService implements OnApplicationBootstrap {
    constructor(
        @InjectRepository(UserEntity)
        private userRepo: Repository<UserEntity>
    ) {}

    // створюємо адміна з .env якщо його ще немає
    async onApplicationBootstrap() {
        const email = process.env.ADMIN_EMAIL
        const password = process.env.ADMIN_PASSWORD
        if (!email || !password) {
            return
        }
        const exists = await this.userRepo.existsBy({ email: email.toLowerCase() })
        if (!exists) {
            await this.create(email, password, Role.ADMIN)
            console.log("[UsersService] Створено адміна " + email)
        }
    }

    async create(email: string, password: string, role: Role = Role.BUILDER) {
        email = email.toLowerCase()
        if (await this.userRepo.existsBy({ email })) {
            throw new ConflictException("Цей email вже зареєстрований")
        }

        const passwordHash = await bcrypt.hash(password, 10)
        const user = this.userRepo.create({ email, passwordHash, role })
        const saved = await this.userRepo.save(user)

        // пароль назад не віддаємо
        const { passwordHash: hash, ...result } = saved
        return result
    }

    // passwordHash має select: false, тому додаємо його вручну
    findByEmailWithPassword(email: string) {
        return this.userRepo
            .createQueryBuilder("user")
            .addSelect("user.passwordHash")
            .where("user.email = :email", { email: email.toLowerCase() })
            .getOne()
    }

    async findById(id: string) {
        const user = await this.userRepo.findOneBy({ id })
        if (!user) {
            throw new NotFoundException(`Користувача з ID ${id} не знайдено`)
        }
        return user
    }

    findAll() {
        return this.userRepo.find({ order: { createdAt: "ASC" } })
    }

    async updateRole(id: string, role: Role) {
        const user = await this.findById(id)
        user.role = role
        return this.userRepo.save(user)
    }
}
