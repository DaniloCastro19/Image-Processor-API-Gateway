import type { IUserRepository } from "../../../DomainLayer/interfaces/IUserRepository.js";
import type { UserEntity } from "../../../DomainLayer/models/UserEntity.js";
import { UserModel } from "../../schemas/User.js";

export class UserMongoRepository implements IUserRepository {
    async create(): Promise<UserEntity> {
        throw new Error("UserMongoRepository is read-only. Create users in MySQL/Prisma side.");
    }

    async findById(id: string): Promise<UserEntity | null> {
        const doc = await UserModel.findOne({ id, __deleted: { $ne: true } }).lean();
        if (!doc) return null;
        return {
            id: doc.id,
            username: doc.username,
            email: doc.email,
            password: doc.password,
            createdAt: doc.createdAt,
        };
    }

    async findByEmail(email: string): Promise<UserEntity | null> {
        const doc = await UserModel.findOne({ email, __deleted: { $ne: true } }).lean();
        if (!doc) return null;
        return {
            id: doc.id,
            username: doc.username,
            email: doc.email,
            password: doc.password,
            createdAt: doc.createdAt,
        };
    }

    async findByUsername(username: string): Promise<UserEntity | null> {
        const doc = await UserModel.findOne({ username, __deleted: { $ne: true } }).lean();
        if (!doc) return null;
        return {
            id: doc.id,
            username: doc.username,
            email: doc.email,
            password: doc.password,
            createdAt: doc.createdAt,
        };
    }
}
