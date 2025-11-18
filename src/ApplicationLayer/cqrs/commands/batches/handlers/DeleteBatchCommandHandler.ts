import type { IBatchWriteRepository } from "../../../../../ApplicationLayer/interfaces/repositories/write/IBatchWriteRepository";
import { DeleteBatchCommand } from "../DeleteBatchCommand";

export class DeleteBatchCommandHandler {
    constructor(private readonly repository: IBatchWriteRepository) {}

    async execute(command: DeleteBatchCommand) {
        return this.repository.delete(command.batchId);
    }
}
