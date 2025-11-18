import { UserReadModel } from "../../../dtos/users/UserReadModel";

export interface IUserReadRepository {
  findById(id: string): Promise<UserReadModel | null>;
  findByEmail(email: string): Promise<UserReadModel | null>;
}
