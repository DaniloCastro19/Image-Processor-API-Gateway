import type { UserEntity } from "../models/UserEntity";

export interface IUserRepository {
    create(input: Omit<UserEntity, "id" | "createdAt">): Promise<UserEntity>;
    findById(id: string): Promise<UserEntity | null>;
    findByEmail(email: string): Promise<UserEntity | null>;
    findByUsername(username: string): Promise<UserEntity | null>;
}
