import type { IImageRequestRepository } from "../../../DomainLayer/interfaces/IImageRequestRepository";
import type { ImageRequestEntity } from "../../../DomainLayer/models/ImageRequestEntity";
import { ImageRequestModel } from "../../schemas/ImageRequest";

export class ImageRequestMongoRepository implements IImageRequestRepository {
    async create(input: Omit<ImageRequestEntity, "id">): Promise<ImageRequestEntity> {
        const doc = await ImageRequestModel.create({ id: crypto.randomUUID(), ...input });
        return {
            id: doc.id,
            userId: doc.userId,
            batchId: doc.batchId,
            signedUrl: doc.signedUrl,
            processingMetadata: doc.processingMetadata,
            timestamp: doc.timestamp,
        };
    }
    async findById(id: string): Promise<ImageRequestEntity | null> {
        const doc = await ImageRequestModel.findOne({ id }).lean();
        return doc ? {
            id: doc.id,
            userId: doc.userId,
            batchId: doc.batchId,
            signedUrl: doc.signedUrl,
            processingMetadata: doc.processingMetadata,
            timestamp: doc.timestamp,
        } : null;
    }
    async findByBatch(batchId: string): Promise<readonly ImageRequestEntity[]> {
        const rows = await ImageRequestModel.find({ batchId }).lean();
        return rows.map(r => ({
            id: r.id,
            userId: r.userId,
            batchId: r.batchId,
            signedUrl: r.signedUrl,
            processingMetadata: r.processingMetadata,
            timestamp: r.timestamp,
        }));
    }
    async findByUser(userId: string) {
        const rows = await ImageRequestModel.find({ userId }).lean();
        return rows.map(r => ({
            id: r.id,
            userId: r.userId,
            batchId: r.batchId,
            signedUrl: r.signedUrl,
            processingMetadata: r.processingMetadata,
            timestamp: r.timestamp,
        }));
    }

}
