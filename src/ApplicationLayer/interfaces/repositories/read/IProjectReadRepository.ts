import { ProjectReadModel } from "../../../dtos/projects/ProjectReadModel";

export interface IProjectReadRepository {
  findById(id: string): Promise<ProjectReadModel | null>;
  findAllByUserId(userId: string): Promise<ProjectReadModel[]>;
}
