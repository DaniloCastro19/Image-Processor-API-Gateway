import type { UserEntity } from "../../../../DomainLayer/models/UserEntity";

export interface IUserWriteRepository {
    create(input: Omit<UserEntity, "id" | "createdAt">): Promise<UserEntity>;
    findById(id: string): Promise<UserEntity | null>;
    findByEmail(email: string): Promise<UserEntity | null>;
    findByUsername(username: string): Promise<UserEntity | null>;
}
