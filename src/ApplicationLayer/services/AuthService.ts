import bcrypt from "bcryptjs";
import type {
    LoginUserResponse,
    RegisterUserRequest,
    RegisterUserResponse,
} from "../../DomainLayer/dtos/AuthDTOs";
import type { IAuthService } from "../../DomainLayer/interfaces/IAuthService";
import type { IUserRepository } from "../../DomainLayer/interfaces/IUserRepository";
import type { UserEntity } from "../../DomainLayer/models/UserEntity";
import { JwtAdapter } from "../../InfrastructureLayer/adapters/JwtAdapter";
import { envs } from "../config/environments";

export class AuthService implements IAuthService {
    constructor(
        private readonly userCommandRepo: IUserRepository,
    ) { }

    async register(input: RegisterUserRequest): Promise<RegisterUserResponse> {
        const existingByEmail = await this.userCommandRepo.findByEmail(input.email);
        if (existingByEmail) {
            throw new Error("Email is already in use");
        }

        const existingByUsername = await this.userCommandRepo.findByUsername(input.username);
        if (existingByUsername) {
            throw new Error("Username is already in use");
        }

        const passwordHash = await bcrypt.hash(input.password, 10);

        const created = await this.userCommandRepo.create({
            username: input.username,
            email: input.email,
            password: passwordHash,
        });

        return {
            id: created.id,
            username: created.username,
            email: created.email,
            createdAt: created.createdAt,
        };
    }

    async login(user: UserEntity): Promise<LoginUserResponse> {
        const payload = {
            sub: user.id,
            username: user.username,
            email: user.email,
        };

        const token = JwtAdapter.sign(
            payload,
            envs.JWT_SECRET,
            envs.JWT_EXPIRES_IN,
        );

        return {
            accessToken: token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
            },
        };
    }
}
