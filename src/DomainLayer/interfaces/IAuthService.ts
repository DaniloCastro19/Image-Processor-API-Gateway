import type {
    LoginUserResponse,
    RegisterUserRequest,
    RegisterUserResponse,
} from "../dtos/AuthDTOs.js";
import type { UserEntity } from "../models/UserEntity.js";

export interface IAuthService {
    register(input: RegisterUserRequest): Promise<RegisterUserResponse>;
    login(user: UserEntity): Promise<LoginUserResponse>;
}
