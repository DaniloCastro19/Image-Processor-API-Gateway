import type { IBatchReadRepository } from "../../../../../ApplicationLayer/interfaces/repositories/read/IBatchReadRepository";
import { GetBatchByIdQuery } from "../GetBatchByIdQuery";

export class GetBatchByIdQueryHandler {
    constructor(private readonly repository: IBatchReadRepository) {}

    async execute(query: GetBatchByIdQuery) {
        return this.repository.findById(query.batchId);
    }
}
