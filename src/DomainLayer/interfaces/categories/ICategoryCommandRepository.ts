import type { CategoryEntity } from "../../models/ProjectEntity";

export interface ICategoryCommandRepository {
    create(input: Omit<CategoryEntity, "id">): Promise<CategoryEntity>;
}
