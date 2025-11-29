import type { ImageRequestEntity } from "../models/ImageRequestEntity.js";
export interface IImageRequestRepository {
    create(input: Omit<ImageRequestEntity, "id">): Promise<ImageRequestEntity>;
    findById(id: string): Promise<ImageRequestEntity | null>;
    findByBatch(batchId: string): Promise<readonly ImageRequestEntity[]>;
    findByUser(userId: string): Promise<readonly ImageRequestEntity[]>;
}
