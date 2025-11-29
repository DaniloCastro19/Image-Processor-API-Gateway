import type { IBatchRepository } from "../../../DomainLayer/interfaces/IBatchRepository.js";
import type { BatchEntity } from "../../../DomainLayer/models/BatchEntity.js";
import { BatchModel } from "../../schemas/Batch.js";

export class BatchMongoRepository implements IBatchRepository {
    async create(input: Omit<BatchEntity, "id">): Promise<BatchEntity> {
        const doc = await BatchModel.create({ id: crypto.randomUUID(), ...input });
        return {
            id: doc.id,
            categoryId: doc.categoryId,
            createdAt: doc.createdAt,
            operation: doc.operation,
        };
    }

    async findById(id: string): Promise<BatchEntity | null> {
        const doc = await BatchModel.findOne({ id, __deleted: { $ne: true } }).lean();
        return doc
            ? {
                id: doc.id,
                categoryId: doc.categoryId,
                createdAt: doc.createdAt,
                operation: doc.operation,
            }
            : null;
    }

    async findByCategory(categoryId: string): Promise<readonly BatchEntity[]> {
        const rows = await BatchModel.find({ categoryId, __deleted: { $ne: true } }).lean();
        return rows.map((r) => ({
            id: r.id,
            categoryId: r.categoryId,
            createdAt: r.createdAt,
            operation: r.operation,
        }));
    }
}
