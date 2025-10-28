import crypto from "node:crypto";
import type { IUserRepository } from "../../../DomainLayer/interfaces/IUserRepository";
import type { UserEntity } from "../../../DomainLayer/models/UserEntity";
import { UserModel } from "../../schemas/User";

export class UserMongoRepository implements IUserRepository {
    async create(input: Omit<UserEntity, "id" | "createdAt">): Promise<UserEntity> {
        const doc = await UserModel.create({
            id: crypto.randomUUID(),
            ...input,
            createdAt: new Date(),
        });
        return { id: doc.id, username: doc.username, email: doc.email, password: doc.password, createdAt: doc.createdAt };
    }

    async findById(id: string): Promise<UserEntity | null> {
        const doc = await UserModel.findOne({ id }).lean();
        return doc ? { id: doc.id, username: doc.username, email: doc.email, password: doc.password, createdAt: doc.createdAt } : null;
    }

    async findByEmail(email: string): Promise<UserEntity | null> {
        const doc = await UserModel.findOne({ email }).lean();
        return doc ? { id: doc.id, username: doc.username, email: doc.email, password: doc.password, createdAt: doc.createdAt } : null;
    }

    async findByUsername(username: string): Promise<UserEntity | null> {
        const doc = await UserModel.findOne({ username }).lean();
        return doc ? { id: doc.id, username: doc.username, email: doc.email, password: doc.password, createdAt: doc.createdAt } : null;
    }
}
