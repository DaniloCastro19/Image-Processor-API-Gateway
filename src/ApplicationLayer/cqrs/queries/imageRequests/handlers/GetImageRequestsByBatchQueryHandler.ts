import type { IImageRequestReadRepository } from "../../../../../ApplicationLayer/interfaces/repositories/read/IImageRequestReadRepository";
import { GetImageRequestsByBatchQuery } from "../GetImageRequestsByBatchQuery";

export class GetImageRequestsByBatchQueryHandler {
    constructor(private readonly repository: IImageRequestReadRepository) {}

    async execute(query: GetImageRequestsByBatchQuery) {
        return this.repository.findByBatch(query.batchId);
    }
}