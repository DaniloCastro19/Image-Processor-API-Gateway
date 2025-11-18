import { BatchModel } from "../../schemas/Batch";
import { IBatchReadRepository } from "../../../ApplicationLayer/interfaces/repositories/read/IBatchReadRepository";
import { BatchReadModel } from "../../../ApplicationLayer/dtos/batches/BatchReadModel";

export class BatchReadMongoRepository implements IBatchReadRepository {

  async findById(id: string): Promise<BatchReadModel | null> {
    const doc = await BatchModel.findOne({ _id: id, __deleted: false }).lean();
    if (!doc) return null;

    return {
      id: doc._id,
      projectId: doc.project_id,
      operation: doc.operation,
      createdAt: doc.created_at
    };
  }

  async findByProject(projectId: string): Promise<BatchReadModel[]> {
    const docs = await BatchModel.find({ project_id: projectId, __deleted: false }).lean();

    return docs.map((doc) => ({
      id: doc._id,
      projectId: doc.project_id,
      operation: doc.operation,
      createdAt: doc.created_at
    }));
  }
}
