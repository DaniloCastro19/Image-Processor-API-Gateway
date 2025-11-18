export class CreateBatchCommand {
    constructor(
        public readonly projectId: string,
        public readonly operation: string,
        public readonly createdAt: Date = new Date()
    ) {}
}