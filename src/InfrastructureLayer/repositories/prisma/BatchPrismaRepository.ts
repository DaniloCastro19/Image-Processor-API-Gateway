import type { IBatchRepository } from "../../../DomainLayer/interfaces/IBatchRepository";
import type { BatchEntity } from "../../../DomainLayer/models/BatchEntity";
import { prisma } from "./PrismaClient";

export class BatchPrismaRepository implements IBatchRepository {
    async create(input: Omit<BatchEntity, "id">): Promise<BatchEntity> {
        const created = await prisma.batches.create({
            data: {
                category_id: input.categoryId,
                created_at: input.createdAt,
                operation: input.operation,
            },
        });
        return {
            id: created.id,
            categoryId: created.category_id,
            createdAt: created.created_at,
            operation: created.operation,
        };
    }

    async findById(id: string): Promise<BatchEntity | null> {
        const r = await prisma.batches.findUnique({ where: { id } });
        return r
            ? { id: r.id, categoryId: r.category_id, createdAt: r.created_at, operation: r.operation }
            : null;
    }

    async findByCategory(categoryId: string): Promise<readonly BatchEntity[]> {
        const rows = await prisma.batches.findMany({ where: { category_id: categoryId } });
        return rows.map((r: { id: string; category_id: string; created_at: Date; operation: string }) => ({
            id: r.id,
            categoryId: r.category_id,
            createdAt: r.created_at,
            operation: r.operation,
        }));
    }
}
