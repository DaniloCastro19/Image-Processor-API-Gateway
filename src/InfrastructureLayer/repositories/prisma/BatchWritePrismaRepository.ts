import type { IBatchWriteRepository } from "../../../ApplicationLayer/interfaces/repositories/write/IBatchWriteRepository";
import type { BatchEntity } from "../../../DomainLayer/models/BatchEntity";
import { prisma } from "../../adapters/PrismaClient";

type BatchPrismaRow = {
    id: string;
    project_id: string;
    created_at: Date | null;
    operation: string | null;
};

export class BatchPrismaWriteRepository implements IBatchWriteRepository {
    async create(input: Omit<BatchEntity, "id">): Promise<BatchEntity> {
        const created = await prisma.batches.create({
            data: {
                project_id: input.projectId,
                created_at: input.createdAt,
                operation: input.operation,
            },
        });

        return {
            id: created.id,
            projectId: created.project_id,
            createdAt: created.created_at ?? new Date(),
            operation: created.operation ?? "",
        };
    }

    async findById(id: string): Promise<BatchEntity | null> {
        const r = await prisma.batches.findUnique({ where: { id } });
        if (!r) return null;

        return {
            id: r.id,
            projectId: r.project_id,
            createdAt: r.created_at ?? new Date(),
            operation: r.operation ?? "",
        };
    }

    async findByProject(projectId: string): Promise<readonly BatchEntity[]> {
        const rows = await prisma.batches.findMany({
            where: { project_id: projectId },
        });

        return rows.map((r: BatchPrismaRow) => ({
            id: r.id,
            projectId: r.project_id,
            createdAt: r.created_at ?? new Date(),
            operation: r.operation ?? "",
        }));
    }
    
    async delete(id: string): Promise<boolean> {
        try {
            await prisma.batches.delete({ where: { id } });
            return true;
        } catch (error) {
            return false;
        }
    }
}
