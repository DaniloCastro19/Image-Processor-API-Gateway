/**
 * Image processing request.
 * @typedef {object} ImageRequestEntity
 * @property {string} id UUID.
 * @property {string} userId UUID of the request author.
 * @property {string} batchId UUID of the batch.
 * @property {string} signedUrl Signed URL of the source file.
 * @property {string} processingMetadata Metadata (plain string for now).
 * @property {Date} timestamp Date/time of the request.
 */
export interface ImageRequestEntity {
    readonly id: string;
    readonly userId: string;
    readonly batchId: string;
    readonly signedUrl: string;
    readonly processingMetadata: string | null;
    readonly timestamp: Date;
}
