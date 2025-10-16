import { ImageRequest } from "../models/ImageEntity"

// Object Detection
export interface DetectObjectsRequest extends ImageRequest {
    /*
        Considerations for the modeling (DER):

        config: {
            confidenceThreshold: number;
            targetObjects?: string []
            maxResults: number;
        };
    */
    operation: 'detect',
}

export interface DetectObjectResponse {
        // Considerations for the modeling (DER):
    // requestId: string;
    // userId: string;
    // imageId: string;
    success: boolean;
    processingTime: string;
    detectedObjects: Array<{
        label: string;
        confidence: number;
    }>;
    timestamp: string;
    error?: string;
}

