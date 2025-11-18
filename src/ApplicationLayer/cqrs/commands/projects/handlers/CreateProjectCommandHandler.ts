import type { IProjectWriteRepository } from "../../../../../ApplicationLayer/interfaces/repositories/write/IProjectWriteRepository";
import { CreateProjectCommand } from "../CreateProjectCommand";

export class CreateProjectCommandHandler {
    constructor(private readonly repository: IProjectWriteRepository) {}

    async execute(command: CreateProjectCommand) {
        if (!command.userId) throw new Error("UserID required");
        if (!command.name?.trim()) throw new Error("Name required");
        return this.repository.create({ userId: command.userId, name: command.name });
    }
}