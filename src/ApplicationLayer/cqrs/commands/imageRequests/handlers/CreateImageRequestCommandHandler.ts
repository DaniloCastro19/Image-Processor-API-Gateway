import type { IImageRequestWriteRepository } from "../../../../../ApplicationLayer/interfaces/repositories/write/IImageRequestWriteRepository";
import { CreateImageRequestCommand } from "../CreateImageRequestCommand";

export class CreateImageRequestCommandHandler {
    constructor(private readonly repository: IImageRequestWriteRepository) {}

    async execute(command: CreateImageRequestCommand) {
        return this.repository.create({
            userId: command.userId,
            batchId: command.batchId,
            signedUrl: command.signedUrl,
            processingMetadata: command.processingMetadata ?? null,
        });
    }
}
