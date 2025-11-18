export class CreateImageRequestCommand {
    constructor(
        public readonly userId: string,
        public readonly batchId: string,
        public readonly signedUrl: string,
        public readonly processingMetadata?: string,
        public readonly timestamp: Date = new Date()
    ) {}
}
