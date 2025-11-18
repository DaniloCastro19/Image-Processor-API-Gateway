import { UserModel } from "../../schemas/User";
import { IUserReadRepository } from "../../../ApplicationLayer/interfaces/repositories/read/IUserReadRepository";
import { UserReadModel } from "../../../ApplicationLayer/dtos/users/UserReadModel";

export class UserReadMongoRepository implements IUserReadRepository {

  async findById(id: string): Promise<UserReadModel | null> {
    const doc = await UserModel.findOne({ _id: id, __deleted: false }).lean();
    if (!doc) return null;

    return {
      id: doc._id,
      username: doc.username,
      email: doc.email,
      createdAt: doc.created_at
    };
  }

  async findByEmail(email: string): Promise<UserReadModel | null> {
    const doc = await UserModel.findOne({ email, __deleted: false }).lean();
    if (!doc) return null;

    return {
      id: doc._id,
      username: doc.username,
      email: doc.email,
      createdAt: doc.created_at
    };
  }
}
