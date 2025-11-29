import type { BatchEntity } from "../models/BatchEntity.js";

export interface IBatchRepository {
    create(input: Omit<BatchEntity, "id">): Promise<BatchEntity>;
    findById(id: string): Promise<BatchEntity | null>;
    findByCategory(categorieId: string): Promise<readonly BatchEntity[]>;
}
