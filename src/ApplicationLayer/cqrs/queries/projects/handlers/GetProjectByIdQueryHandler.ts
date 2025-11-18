import type { IProjectReadRepository } from "../../../../../ApplicationLayer/interfaces/repositories/read/IProjectReadRepository";
import { GetProjectByIdQuery } from "../GetProjectByIdQuery";

export class GetProjectByIdQueryHandler {
    constructor(private readonly repository: IProjectReadRepository) {}

    async execute(query: GetProjectByIdQuery) {
        return this.repository.findById(query.projectId);
    }
}
