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
/**
 * @typedef {object} DetectObjectResponse
 * @property {string} requestId
 * @property {string} success
 * @property {string} processingTime
 * @property {Array<ObjectsDetected>} detectedObjects
 * @property {string} timestamp
 * @property {string} error
 */
export interface DetectObjectResponse {
    /*
        Considerations for the modeling (DER):
        userId: string;
        imageId: string;
    */
    requestId: string;
    success: boolean;
    processingTime: number; // Seconds
    detectedObjects: Array<ObjectsDetected>;
    timestamp: string;
    error?: string;
}

export interface BrokerPendingRequest {
    resolve: (response: DetectObjectResponse) => void,
    reject: (response: DetectObjectResponse) => void,
    // eslint-disable-next-line no-undef
    timeout: NodeJS.Timeout
}

// Could be modified
/**
 * @typedef {object} ObjectsDetected
 * @property {string} label
 * @property {number} confidence
 */
interface ObjectsDetected {
    label: string;
    confidence: number;
}
