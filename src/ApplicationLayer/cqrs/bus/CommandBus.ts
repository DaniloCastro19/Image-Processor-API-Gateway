export class CommandBus {
    private handlers = new Map<string, any>();

    register(commandName: string, handler: any) {
        this.handlers.set(commandName, handler);
    }

    async execute(command: any) {
        const name = command.constructor.name;
        const handler = this.handlers.get(name);
        if (!handler) throw new Error(`No handler registered for command ${name}`);
        return handler.execute(command);
    }
}
