
export interface Image {
    // imageId: string -> Must have
    imageData: string; // Base64 img
    metadata?: ImageMetadata
}

interface ImageMetadata {
    filename: string;
    size: string;
    format: string;
}
