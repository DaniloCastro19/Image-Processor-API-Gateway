import type { ProjectEntity } from "../../../../DomainLayer/models/ProjectEntity";

export interface IProjectWriteRepository {
    create(input: Omit<ProjectEntity, "id">): Promise<ProjectEntity>;
    findById(id: string): Promise<ProjectEntity | null>;
    findByUser(userId: string): Promise<readonly ProjectEntity[]>;
    delete(id: string): Promise<void>;
    updateName(id: string, newName: string): Promise<ProjectEntity>;
}
