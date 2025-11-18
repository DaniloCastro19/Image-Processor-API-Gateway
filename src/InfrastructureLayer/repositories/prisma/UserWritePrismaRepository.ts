import type { IUserWriteRepository } from "../../../ApplicationLayer/interfaces/repositories/write/IUserWriteRepository";
import type { UserEntity } from "../../../DomainLayer/models/UserEntity";
import { prisma } from "../../adapters/PrismaClient";

export class UserWritePrismaRepository implements IUserWriteRepository {
    
    async create(input: Omit<UserEntity, "id" | "createdAt">): Promise<UserEntity> {
        const u = await prisma.users.create({
            data: {
                username: input.username,
                email: input.email,
                password: input.password,
            },
        });
        return {
            id: u.id,
            username: u.username,
            email: u.email,
            password: u.password,
            createdAt: u.created_at ?? new Date(),
        };
    }

    async findById(id: string): Promise<UserEntity | null> {
        const u = await prisma.users.findUnique({ where: { id } });
        return u
            ? {
                id: u.id,
                username: u.username,
                email: u.email,
                password: u.password,
                createdAt: u.created_at ?? new Date(),
            }
            : null;
    }

    async findByEmail(email: string): Promise<UserEntity | null> {
        const u = await prisma.users.findUnique({ where: { email } });
        return u
            ? {
                id: u.id,
                username: u.username,
                email: u.email,
                password: u.password,
                createdAt: u.created_at ?? new Date(),
            }
            : null;
    }

    async findByUsername(username: string): Promise<UserEntity | null> {
        const u = await prisma.users.findUnique({ where: { username } });
        return u
            ? {
                id: u.id,
                username: u.username,
                email: u.email,
                password: u.password,
                createdAt: u.created_at ?? new Date(),
            }
            : null;
    }
}
