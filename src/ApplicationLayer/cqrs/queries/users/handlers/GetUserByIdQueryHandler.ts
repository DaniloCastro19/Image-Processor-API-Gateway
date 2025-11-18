import type { IUserReadRepository } from "../../../../../ApplicationLayer/interfaces/repositories/read/IUserReadRepository";
import { GetUserByIdQuery } from "../GetUserByIdQuery";

export class GetUserByIdQueryHandler {
    constructor(private readonly repository: IUserReadRepository) {}

    async execute(query: GetUserByIdQuery) {
        return this.repository.findById(query.id);
    }
}
