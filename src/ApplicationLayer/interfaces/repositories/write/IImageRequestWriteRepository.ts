import type { ImageRequestEntity } from "../../../../DomainLayer/models/ImageRequestEntity";

export interface IImageRequestWriteRepository {
    create(input: Omit<ImageRequestEntity, "id" | "timestamp">): Promise<ImageRequestEntity>;
    findById(id: string): Promise<ImageRequestEntity | null>;
    findByUser(userId: string): Promise<readonly ImageRequestEntity[]>;
    findByBatch(batchId: string): Promise<readonly ImageRequestEntity[]>;
}
