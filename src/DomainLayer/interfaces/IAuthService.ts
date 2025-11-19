import type {
    LoginUserResponse,
    RegisterUserRequest,
    RegisterUserResponse,
} from "../dtos/AuthDTOs";
import type { UserEntity } from "../models/UserEntity";

export interface IAuthService {
    register(input: RegisterUserRequest): Promise<RegisterUserResponse>;
    login(user: UserEntity): Promise<LoginUserResponse>;
}
