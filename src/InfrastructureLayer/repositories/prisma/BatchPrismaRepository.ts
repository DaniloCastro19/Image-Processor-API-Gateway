import type { IBatchRepository } from "../../../DomainLayer/interfaces/IBatchRepository.js";
import type { BatchEntity } from "../../../DomainLayer/models/BatchEntity.js";
import { prisma } from "../../adapters/PrismaClient.js";

type BatchPrismaRow = {
    id: string;
    categorie_id: string;
    created_at: Date | null;
    operation: string | null;
};


export class BatchPrismaRepository implements IBatchRepository {
    async create(input: Omit<BatchEntity, "id">): Promise<BatchEntity> {
        const created = await prisma.batches.create({
            data: {
                categorie_id: input.categoryId,
                created_at: input.createdAt,
                operation: input.operation,
            },
        });

        return {
            id: created.id,
            categoryId: created.categorie_id,
            createdAt: created.created_at ?? new Date(),
            operation: created.operation ?? "",
        };
    }

    async findById(id: string): Promise<BatchEntity | null> {
        const r = await prisma.batches.findUnique({ where: { id } });
        if (!r) return null;
        return {
            id: r.id,
            categoryId: r.categorie_id,
            createdAt: r.created_at ?? new Date(),
            operation: r.operation ?? "",
        };
    }

    async findByCategory(categoryId: string): Promise<readonly BatchEntity[]> {
        const rows = await prisma.batches.findMany({
            where: { categorie_id: categoryId },
        });

        return rows.map((r: BatchPrismaRow) => ({
            id: r.id,
            categoryId: r.categorie_id,
            createdAt: r.created_at ?? new Date(),
            operation: r.operation ?? "",
        }));
    }
}
