import type { IProjectReadRepository } from "../../../../../ApplicationLayer/interfaces/repositories/read/IProjectReadRepository";
import { GetProjectsByUserQuery } from "../GetProjectsByUserQuery";

export class GetProjectsByUserQueryHandler {
    constructor(private readonly repository: IProjectReadRepository) {}

    async execute(query: GetProjectsByUserQuery) {
        return this.repository.findAllByUserId(query.userId);
    }
}
