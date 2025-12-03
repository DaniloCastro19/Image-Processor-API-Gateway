import type { CategoryEntity } from "../../models/ProjectEntity";

export interface ICategoryQueryRepository {
    findById(id: string): Promise<CategoryEntity | null>;
    findByUser(userId: string): Promise<readonly CategoryEntity[]>;
}
