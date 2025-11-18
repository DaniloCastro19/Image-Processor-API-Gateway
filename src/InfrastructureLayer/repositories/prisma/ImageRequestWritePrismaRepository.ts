import type { IImageRequestWriteRepository } from "../../../ApplicationLayer/interfaces/repositories/write/IImageRequestWriteRepository";
import type { ImageRequestEntity } from "../../../DomainLayer/models/ImageRequestEntity";
import { prisma } from "../../adapters/PrismaClient";

type ImageRequestPrismaRow = {
    id: string;
    user_id: string;
    batche_id: string;
    signed_url: string;
    processing_metadata: string | null;
    timestamp: Date | null;
};

export class ImageRequestWritePrismaRepository implements IImageRequestWriteRepository {
    async create(input: Omit<ImageRequestEntity, "id">): Promise<ImageRequestEntity> {
        const created = await prisma.image_requests.create({
            data: {
                user_id: input.userId,
                batche_id: input.batchId,
                signed_url: input.signedUrl,
                processing_metadata: input.processingMetadata,
                timestamp: input.timestamp,
            },
        });

        return {
            id: created.id,
            userId: created.user_id,
            batchId: created.batche_id,
            signedUrl: created.signed_url,
            processingMetadata: created.processing_metadata ?? "",
            timestamp: created.timestamp ?? new Date(),
        };
    }

    async findById(id: string): Promise<ImageRequestEntity | null> {
        const r = await prisma.image_requests.findUnique({ where: { id } });
        if (!r) return null;
        return {
            id: r.id,
            userId: r.user_id,
            batchId: r.batche_id,
            signedUrl: r.signed_url,
            processingMetadata: r.processing_metadata ?? "",
            timestamp: r.timestamp ?? new Date(),
        };
    }

    async findByBatch(batchId: string): Promise<readonly ImageRequestEntity[]> {
        const rows = await prisma.image_requests.findMany({
            where: { batche_id: batchId },
        });

        return rows.map((r: ImageRequestPrismaRow) => ({
            id: r.id,
            userId: r.user_id,
            batchId: r.batche_id,
            signedUrl: r.signed_url,
            processingMetadata: r.processing_metadata ?? "",
            timestamp: r.timestamp ?? new Date(),
        }));
    }

    async findByUser(userId: string): Promise<readonly ImageRequestEntity[]> {
        const rows = await prisma.image_requests.findMany({
            where: { user_id: userId },
        });

        return rows.map((r: ImageRequestPrismaRow) => ({
            id: r.id,
            userId: r.user_id,
            batchId: r.batche_id,
            signedUrl: r.signed_url,
            processingMetadata: r.processing_metadata ?? "",
            timestamp: r.timestamp ?? new Date(),
        }));
    }
}
