import type { IUserWriteRepository } from "../../../../../ApplicationLayer/interfaces/repositories/write/IUserWriteRepository";
import { CreateUserCommand } from "../CreateUserCommand";

export class CreateUserCommandHandler {
    constructor(private readonly repository: IUserWriteRepository) {}

    async execute(command: CreateUserCommand) {
        return this.repository.create({
            username: command.username,
            email: command.email,
            password: command.password
        });
    }
}
