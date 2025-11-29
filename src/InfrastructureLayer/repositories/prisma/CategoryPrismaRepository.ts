import type { ICategoryRepository } from "../../../DomainLayer/interfaces/ICategoryRepository.js";
import type { CategoryEntity } from "../../../DomainLayer/models/CategoryEntity.js";
import { prisma } from "../../adapters/PrismaClient.js";


export class CategoryPrismaRepository implements ICategoryRepository {
    async create(input: Omit<CategoryEntity, "id">): Promise<CategoryEntity> {
        const created = await prisma.categories.create({
            data: { user_id: input.userId, name: input.name },
        });
        return { id: created.id, userId: created.user_id, name: created.name };
    }
    async findById(id: string): Promise<CategoryEntity | null> {
        const c = await prisma.categories.findUnique({ where: { id } });
        return c ? { id: c.id, userId: c.user_id, name: c.name } : null;
    }
    async findByUser(userId: string): Promise<readonly CategoryEntity[]> {
        const rows = await prisma.categories.findMany({ where: { user_id: userId } });
        return rows.map((r: { id: string; user_id: string; name: string }) => ({
            id: r.id,
            userId: r.user_id,
            name: r.name,
        }));
    }
}
