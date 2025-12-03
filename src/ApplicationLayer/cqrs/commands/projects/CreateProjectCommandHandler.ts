import { CreateProjectCommand } from "./CreateProjectCommand";
import type { IProjectWriteRepository } from "../../../interfaces/repositories/write/IProjectWriteRepository";

export class CreateProjectCommandHandler {
    constructor(private readonly repository: IProjectWriteRepository) {}

    async execute(command: CreateProjectCommand) {
        if (!command.userId) throw new Error("UserID required");
        if (!command.name || !command.name.trim()) throw new Error("Name required");

        return this.repository.create({ userId: command.userId, name: command.name });
    }
}