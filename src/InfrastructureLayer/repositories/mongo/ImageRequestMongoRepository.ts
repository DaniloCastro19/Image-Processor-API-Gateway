import type { IImageRequestRepository } from "../../../DomainLayer/interfaces/IImageRequestRepository.js";
import type { ImageRequestEntity } from "../../../DomainLayer/models/ImageRequestEntity.js";
import { ImageRequestModel } from "../../schemas/ImageRequest.js";

type MongoImageRequestDoc = {
    id: string;
    userId?: string;
    user_id?: string;
    batchId?: string;
    batch_id?: string;
    signedUrl?: string;
    signed_url?: string;
    processingMetadata?: string | Record<string, unknown> | null;
    processing_metadata?: string | Record<string, unknown> | null;
    timestamp?: Date;
    createdAt?: Date;
    __deleted?: boolean;
};

export class ImageRequestMongoRepository implements IImageRequestRepository {
    async create(): Promise<ImageRequestEntity> {
        throw new Error("ImageRequestMongoRepository is read-only. Create image requests in MySQL/Prisma side.");
    }

    private mapDocToEntity(doc: MongoImageRequestDoc): ImageRequestEntity {
        const rawMetadata =
            doc.processingMetadata !== undefined
                ? doc.processingMetadata
                : doc.processing_metadata;

        return {
            id: doc.id,
            userId: (doc.userId ?? doc.user_id) as string,
            batchId: (doc.batchId ?? doc.batch_id) as string,
            signedUrl: (doc.signedUrl ?? doc.signed_url) as string,
            processingMetadata:
                typeof rawMetadata === "string"
                    ? rawMetadata
                    : JSON.stringify(rawMetadata ?? {}),
            timestamp: doc.timestamp ?? doc.createdAt ?? new Date(),
        };
    }

    async findById(id: string): Promise<ImageRequestEntity | null> {
        const doc = await ImageRequestModel.findOne({ id, __deleted: { $ne: true } }).lean<MongoImageRequestDoc>();
        if (!doc) return null;
        return this.mapDocToEntity(doc);
    }

    async findByBatch(batchId: string): Promise<readonly ImageRequestEntity[]> {
        const rows = await ImageRequestModel.find(
            {
                __deleted: { $ne: true },
                $or: [{ batchId }, { batch_id: batchId }],
            },
            {}
        ).lean<MongoImageRequestDoc[]>();

        return rows.map((r) => this.mapDocToEntity(r));
    }

    async findByUser(userId: string): Promise<readonly ImageRequestEntity[]> {
        const rows = await ImageRequestModel.find(
            {
                __deleted: { $ne: true },
                $or: [{ userId }, { user_id: userId }],
            },
            {}
        ).lean<MongoImageRequestDoc[]>();

        return rows.map((r) => this.mapDocToEntity(r));
    }
}
