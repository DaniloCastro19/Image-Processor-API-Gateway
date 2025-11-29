import type { ICategoryRepository } from "../../../DomainLayer/interfaces/ICategoryRepository.js";
import type { CategoryEntity } from "../../../DomainLayer/models/CategoryEntity.js";
import { CategoryModel } from "../../schemas/Category.js";

export class CategoryMongoRepository implements ICategoryRepository {
    async create(input: Omit<CategoryEntity, "id">): Promise<CategoryEntity> {
        const doc = await CategoryModel.create({ id: crypto.randomUUID(), ...input });
        return {
            id: doc.id,
            userId: (doc.user?.id ?? doc.userId) as string,
            name: doc.name,
        };
    }

    async findById(id: string): Promise<CategoryEntity | null> {
        const doc = await CategoryModel.findOne({ id, __deleted: { $ne: true } }).lean();
        if (!doc) return null;
        const userId = (doc.user?.id ?? doc.userId) as string;
        return {
            id: doc.id,
            userId,
            name: doc.name,
        };
    }

    async findByUser(userId: string): Promise<readonly CategoryEntity[]> {
        const rows = await CategoryModel.find(
            {
                __deleted: { $ne: true },
                $or: [{ "user.id": userId }, { userId }],
            },
            {}
        ).lean();

        return rows.map((r) => ({
            id: r.id,
            userId: (r.user?.id ?? r.userId) as string,
            name: r.name,
        }));
    }
}
