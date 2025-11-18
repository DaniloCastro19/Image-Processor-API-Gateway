import type { IBatchWriteRepository } from "../../../../../ApplicationLayer/interfaces/repositories/write/IBatchWriteRepository";
import { CreateBatchCommand } from "../CreateBatchCommand";

export class CreateBatchCommandHandler {
    constructor(private readonly repository: IBatchWriteRepository) {}

    async execute(command: CreateBatchCommand) {
        return this.repository.create({
            projectId: command.projectId,
            operation: command.operation,
            createdAt: command.createdAt
        });
    }
}
