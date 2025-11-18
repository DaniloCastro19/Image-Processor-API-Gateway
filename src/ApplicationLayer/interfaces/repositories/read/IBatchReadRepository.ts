import { BatchReadModel } from "../../../dtos/batches/BatchReadModel";

export interface IBatchReadRepository {
  findById(id: string): Promise<BatchReadModel | null>;
  findByProject(projectId: string): Promise<BatchReadModel[]>;
}
