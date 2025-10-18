import { Image } from "../models/ImageEntity";

// Object Detection
export interface DetectObjectsRequest {
    requestId: string;
    images: Array<Image>
    /*
        Considerations for the modeling (DER):

        userId: string;
        batchId: string; -> Optional to group related images
        timestamp: string;
        config: {
            confidenceThreshold: number;
            targetObjects?: string []
            maxResults: number;
        };
    */
}

// Could be modified
export interface DetectObjectResponse {
    /*
        Considerations for the modeling (DER):
        userId: string;
        imageId: string;
    */
   
    requestId: string;
    success: boolean;
    processingTime: number; // Seconds
    detectedObjects: Array<{
        label: string;
        confidence: number;
    }>;
    timestamp: string;
    error?: string;
}

export interface BrokerPendingRequest {
    resolve: (response: DetectObjectResponse) => void,
    reject: (response: DetectObjectResponse) => void,
    // eslint-disable-next-line no-undef
    timeout: NodeJS.Timeout
}