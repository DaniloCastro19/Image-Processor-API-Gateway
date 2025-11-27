import { DetectObjectResponse, EnhanceImageResponse } from "../dtos/ImageDTOs";
import { Image } from "../models/ImageEntity";
export interface IImageService {
    detectObjects(requestId:string, images: Image | Image []): Promise<DetectObjectResponse>;
    enhanceImage(requestId:string, images: Image | Image []): Promise<EnhanceImageResponse>;
}
