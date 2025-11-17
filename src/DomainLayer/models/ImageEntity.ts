
/**
 * @typedef {object} Image
 * @property {string} imageUrl.required
 * @property {ImageMetadata} [metadata]
 */
export interface Image {
    // imageId: string -> Must have
    imageUrl: string; // img url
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
