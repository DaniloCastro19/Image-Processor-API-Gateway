import type { BatchEntity } from "../../../../DomainLayer/models/BatchEntity";

export interface IBatchWriteRepository {
    delete(id: string): Promise<boolean>;
    create(input: Omit<BatchEntity, "id">): Promise<BatchEntity>;
    findById(id: string): Promise<BatchEntity | null>;
    findByProject(projectId: string): Promise<readonly BatchEntity[]>;
}
