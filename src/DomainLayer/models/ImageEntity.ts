
/**
 * @typedef {object} Image
 * @property {string} imageData.required
 * @property {ImageMetadata} [metadata]
 */
export interface Image {
    // imageId: string -> Must have
    imageData: string; // Base64 img
    file?: {
        buffer: Buffer,
        mimeType: string,
        originalName: string,
        size: number,
    }
    metadata?: ImageMetadata
}

/**
 * @typedef {object} ImageMetadata
 * @property {string} filename
 * @property {number} size
 * @property {string} format
 */
interface ImageMetadata {
    filename: string;
    size: number;
    format: string;
}
