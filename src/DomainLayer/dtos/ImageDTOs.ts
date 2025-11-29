import { Image } from "../models/ImageEntity.js";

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

export interface BrokerPendingRequest<T = DetectObjectResponse> {
    resolve: (response: T) => void,
    reject: (response: T) => void,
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

// Image Enhancement
export interface EnhanceImageRequest {
    requestId: string;
    images: Array<Image>
}

/**
 * @typedef {object} EnhanceImageResponse
 * @property {string} requestId
 * @property {boolean} success
 * @property {number} processingTime
 * @property {Array<EnhancedImage>} enhancedImages
 * @property {string} timestamp
 * @property {string} error
 */
export interface EnhanceImageResponse {

    requestId: string;
    success: boolean;
    processingTime: number; 
    enhancedImages: Array<EnhancedImage>;
    timestamp: string;
    error?: string;
}

/**
 * @typedef {object} EnhancedImage
 * @property {string} imageData
 * @property {string} originalImageId
 * @property {number} enhancementQuality
 */
export interface EnhancedImage {
    imageData: string; 
    originalImageId?: string;
    enhancementQuality: number;
}
