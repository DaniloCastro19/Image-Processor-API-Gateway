import { ProjectModel } from "../../schemas/Project";
import { IProjectReadRepository } from "../../../ApplicationLayer/interfaces/repositories/read/IProjectReadRepository";
import { ProjectReadModel } from "../../../ApplicationLayer/dtos/projects/ProjectReadModel";

export class ProjectReadMongoRepository implements IProjectReadRepository {
  async findById(id: string): Promise<ProjectReadModel | null> {
    const doc = await ProjectModel.findOne({ _id: id, __deleted: false }).lean();
    if (!doc) return null;

    return {
      id: doc._id,
      name: doc.name,
      user: doc.user
        ? {
            id: doc.user._id,
            username: doc.user.username,
            email: doc.user.email
          }
        : null
    };
  }

  async findAllByUserId(userId: string): Promise<ProjectReadModel[]> {
    const docs = await ProjectModel.find({
      "user._id": userId,
      __deleted: false
    }).lean();

    return docs.map((doc) => ({
      id: doc._id,
      name: doc.name,
      user: doc.user
        ? {
            id: doc.user._id,
            username: doc.user.username,
            email: doc.user.email
          }
        : null
    }));
  }
}
