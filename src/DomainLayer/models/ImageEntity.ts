
export interface Image {
    imageData: string; // Base64 img
}

export interface ImageRequest extends Image{
    /*
        Considerations for the modeling (DER)
        requestId: string; UUID per request
        userId: string; 
        imageId: string; 
        batchId?: string
        timestamp: string;
    */
    images: Image;
    operation: 'detect' | 'enhace' | 'effect'; // Just for now. Could be extended.
}
