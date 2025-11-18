import type { IBatchReadRepository } from "../../../../../ApplicationLayer/interfaces/repositories/read/IBatchReadRepository";
import { GetBatchesByProjectQuery } from "../GetBatchesByProjectQuery";

export class GetBatchesByProjectQueryHandler {
    constructor(private readonly repository: IBatchReadRepository) {}

    async execute(query: GetBatchesByProjectQuery) {
        return this.repository.findByProject(query.projectId);
    }
}
