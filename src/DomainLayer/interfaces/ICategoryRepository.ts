import type { CategoryEntity } from "../models/CategoryEntity.js";

export interface ICategoryRepository {
    create(input: Omit<CategoryEntity, "id">): Promise<CategoryEntity>;
    findById(id: string): Promise<CategoryEntity | null>;
    findByUser(userId: string): Promise<readonly CategoryEntity[]>;
}
