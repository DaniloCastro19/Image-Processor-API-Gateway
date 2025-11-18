import type { IUserReadRepository } from "../../../../../ApplicationLayer/interfaces/repositories/read/IUserReadRepository";
import { GetUserByEmailQuery } from "../GetUserByEmailQuery";

export class GetUserByEmailQueryHandler {
    constructor(private readonly repository: IUserReadRepository) {}

    async execute(query: GetUserByEmailQuery) {
        return this.repository.findByEmail(query.email);
    }
}
