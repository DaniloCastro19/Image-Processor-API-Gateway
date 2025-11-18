import type { IProjectWriteRepository } from "../../../../../ApplicationLayer/interfaces/repositories/write/IProjectWriteRepository";
import { UpdateProjectNameCommand } from "../UpdateProjectNameCommand";

export class UpdateProjectNameCommandHandler {
    constructor(private readonly repository: IProjectWriteRepository) {}

    async execute(command: UpdateProjectNameCommand) {
        return this.repository.updateName(command.projectId, command.newName);
    }
}
