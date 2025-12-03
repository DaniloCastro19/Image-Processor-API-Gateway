export class QueryBus {
    private handlers = new Map<string, any>();

    register(queryName: string, handler: any) {
        this.handlers.set(queryName, handler);
    }

    async execute(query: any) {
        const name = query.constructor.name;
        const handler = this.handlers.get(name);
        if (!handler) throw new Error(`No handler registered for query ${name}`);
        return handler.execute(query);
    }
}
