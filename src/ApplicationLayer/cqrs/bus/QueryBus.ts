type Constructor<T> = new (...args: any[]) => T;

export class QueryBus {
    private handlers = new Map<Constructor<any>, any>();

    register<TQuery>(
        queryType: Constructor<TQuery>,
        handler: { execute(query: TQuery): Promise<any> }
    ) {
        this.handlers.set(queryType, handler);
    }

    async execute<TQuery extends object>(query: TQuery): Promise<any> {
        const handler = this.handlers.get(query.constructor as Constructor<TQuery>);
        if (!handler) throw new Error(`No handler registered for query ${query.constructor}`);
        return handler.execute(query);
    }
}
