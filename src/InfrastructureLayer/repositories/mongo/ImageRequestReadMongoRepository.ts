import { ImageRequestModel } from "../../schemas/ImageRequest";
import { IImageRequestReadRepository } from "../../../ApplicationLayer/interfaces/repositories/read/IImageRequestReadRepository";
import { ImageRequestReadModel } from "../../../ApplicationLayer/dtos/imageRequests/ImageRequestReadModel";

export class ImageRequestReadMongoRepository implements IImageRequestReadRepository {
  async findByUser(userId: string): Promise<ImageRequestReadModel[]> {
    const docs = await ImageRequestModel.find({ user_id: userId, __deleted: false }).lean();

    return docs.map((doc) => ({
      id: doc._id,
      signedUrl: doc.signed_url,
      userId: doc.user_id,
      batchId: doc.batch_id,
      processingMetadata: doc.processing_metadata ?? null,
      timestamp: doc.timestamp
    }));
  }

  async findById(id: string): Promise<ImageRequestReadModel | null> {
    const doc = await ImageRequestModel.findOne({ _id: id, __deleted: false }).lean();
    if (!doc) return null;

    return {
      id: doc._id,
      signedUrl: doc.signed_url,
      userId: doc.user_id,
      batchId: doc.batch_id,
      processingMetadata: doc.processing_metadata ?? null,
      timestamp: doc.timestamp
    };
  }

  async findByBatch(batchId: string): Promise<ImageRequestReadModel[]> {
    const docs = await ImageRequestModel.find({ batch_id: batchId, __deleted: false }).lean();

    return docs.map((doc) => ({
      id: doc._id,
      signedUrl: doc.signed_url,
      userId: doc.user_id,
      batchId: doc.batch_id,
      processingMetadata: doc.processing_metadata ?? null,
      timestamp: doc.timestamp
    }));
  }
}
