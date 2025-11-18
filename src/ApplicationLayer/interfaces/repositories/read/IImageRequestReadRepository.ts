import { ImageRequestReadModel } from "../../../dtos/imageRequests/ImageRequestReadModel";

export interface IImageRequestReadRepository {
  findByUser(userId: string): unknown;
  findById(id: string): Promise<ImageRequestReadModel | null>;
  findByBatch(batchId: string): Promise<ImageRequestReadModel[]>;
}
