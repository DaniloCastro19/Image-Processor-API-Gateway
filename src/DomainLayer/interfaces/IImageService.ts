import { DetectObjectResponse, EnhanceImageResponse } from "../dtos/ImageDTOs.js";
import { Image } from "../models/ImageEntity.js";
export interface IImageService {
    detectObjects(requestId:string, images: Image | Image []): Promise<DetectObjectResponse>;
    enhanceImage(requestId:string, images: Image | Image []): Promise<EnhanceImageResponse>;
    applyFilterToImage(requestId:string, filterStyle:string, images: Image | Image []): Promise<EnhanceImageResponse>;
}
