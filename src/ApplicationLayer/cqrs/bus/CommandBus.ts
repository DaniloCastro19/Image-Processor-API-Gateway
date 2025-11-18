type Constructor<T> = new (...args: any[]) => T;

export class CommandBus {
    private handlers = new Map<Constructor<any>, any>();

    register<TCommand>(commandType: Constructor<TCommand>, handler: { execute(command: TCommand): Promise<any> }) {
        this.handlers.set(commandType, handler);
    }

    async execute<TCommand extends object>(command: TCommand): Promise<any> {
        const handler = this.handlers.get(command.constructor as Constructor<TCommand>);
        if (!handler) throw new Error(`No handler registered for command ${command.constructor}`);
        return handler.execute(command);
    }
}