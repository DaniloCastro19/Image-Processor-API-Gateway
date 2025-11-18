import type { IProjectWriteRepository } from "../../../../../ApplicationLayer/interfaces/repositories/write/IProjectWriteRepository";
import { DeleteProjectCommand } from "../DeleteProjectCommand";

export class DeleteProjectCommandHandler {
    constructor(private readonly repository: IProjectWriteRepository) {}

    async execute(command: DeleteProjectCommand) {
        return this.repository.delete(command.projectId);
    }
}
