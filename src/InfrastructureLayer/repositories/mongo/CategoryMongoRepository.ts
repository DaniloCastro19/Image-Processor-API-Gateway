
import type { ICategoryRepository } from "../../../DomainLayer/interfaces/ICategoryRepository";
import type { CategoryEntity } from "../../../DomainLayer/models/CategoryEntity";
import { CategoryModel } from "../../schemas/Category";

export class CategoryMongoRepository implements ICategoryRepository {
    async create(input: Omit<CategoryEntity, "id">): Promise<CategoryEntity> {
        const doc = await CategoryModel.create({ id: crypto.randomUUID(), ...input });
        return { id: doc.id, userId: doc.userId, name: doc.name };
    }
    async findById(id: string): Promise<CategoryEntity | null> {
        const doc = await CategoryModel.findOne({ id }).lean();
        return doc ? { id: doc.id, userId: doc.userId, name: doc.name } : null;
    }
    async findByUser(userId: string): Promise<readonly CategoryEntity[]> {
        const rows = await CategoryModel.find({ userId }).lean();
        return rows.map(r => ({ id: r.id, userId: r.userId, name: r.name }));
    }
}
