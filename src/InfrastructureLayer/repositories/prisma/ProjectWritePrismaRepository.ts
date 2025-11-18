import type { IProjectWriteRepository } from "../../../ApplicationLayer/interfaces/repositories/write/IProjectWriteRepository";
import type { ProjectEntity } from "../../../DomainLayer/models/ProjectEntity";
import { prisma } from "../../adapters/PrismaClient";


export class ProjectWritePrismaRepository implements IProjectWriteRepository {
    async create(input: Omit<ProjectEntity, "id">): Promise<ProjectEntity> {
        const created = await prisma.categories.create({
            data: { user_id: input.userId, name: input.name },
        });
        return { id: created.id, userId: created.user_id, name: created.name };
    }
    
    async findById(id: string): Promise<ProjectEntity | null> {
        const c = await prisma.categories.findUnique({ where: { id } });
        return c ? { id: c.id, userId: c.user_id, name: c.name } : null;
    }

    async findByUser(userId: string): Promise<readonly ProjectEntity[]> {
        const rows = await prisma.categories.findMany({ where: { user_id: userId } });
        return rows.map((r: { id: string; user_id: string; name: string }) => ({
            id: r.id,
            userId: r.user_id,
            name: r.name,
        }));
    }

        async delete(id: string): Promise<void> {
        await prisma.categories.delete({ where: { id } });
    }

    async updateName(id: string, newName: string): Promise<ProjectEntity> {
        const updated = await prisma.categories.update({
            where: { id },
            data: { name: newName }
        });

        return {
            id: updated.id,
            userId: updated.user_id,
            name: updated.name
        };
    }
}
