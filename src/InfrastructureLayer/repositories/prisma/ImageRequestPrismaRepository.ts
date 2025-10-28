import type { IImageRequestRepository } from "../../../DomainLayer/interfaces/IImageRequestRepository";
import type { ImageRequestEntity } from "../../../DomainLayer/models/ImageRequestEntity";
import { prisma } from "./PrismaClient";

export class ImageRequestPrismaRepository implements IImageRequestRepository {
    async create(input: Omit<ImageRequestEntity, "id">): Promise<ImageRequestEntity> {
        const created = await prisma.image_requests.create({
            data: {
                user_id: input.userId,
                batch_id: input.batchId,
                signed_url: input.signedUrl,
                processing_metadata: input.processingMetadata,
                timestamp: input.timestamp,
            },
        });
        return {
            id: created.id,
            userId: created.user_id,
            batchId: created.batch_id,
            signedUrl: created.signed_url,
            processingMetadata: created.processing_metadata,
            timestamp: created.timestamp,
        };
    }
    async findById(id: string): Promise<ImageRequestEntity | null> {
        const r = await prisma.image_requests.findUnique({ where: { id } });
        return r ? {
            id: r.id,
            userId: r.user_id,
            batchId: r.batch_id,
            signedUrl: r.signed_url,
            processingMetadata: r.processing_metadata,
            timestamp: r.timestamp,
        } : null;
    }

    async findByBatch(batchId: string): Promise<readonly ImageRequestEntity[]> {
        const rows = await prisma.image_requests.findMany({ where: { batch_id: batchId } });
        return rows.map((r: {
            id: string;
            user_id: string;
            batch_id: string;
            signed_url: string;
            processing_metadata: string | null;
            timestamp: Date;
        }) => ({
            id: r.id,
            userId: r.user_id,
            batchId: r.batch_id,
            signedUrl: r.signed_url,
            processingMetadata: r.processing_metadata ?? "",
            timestamp: r.timestamp,
        }));
    }

    async findByUser(userId: string): Promise<readonly ImageRequestEntity[]> {
        const rows = await prisma.image_requests.findMany({ where: { user_id: userId } });
        return rows.map((r: {
            id: string;
            user_id: string;
            batch_id: string;
            signed_url: string;
            processing_metadata: string | null;
            timestamp: Date;
        }) => ({
            id: r.id,
            userId: r.user_id,
            batchId: r.batch_id,
            signedUrl: r.signed_url,
            processingMetadata: r.processing_metadata ?? "",
            timestamp: r.timestamp,
        }));
    }


}
