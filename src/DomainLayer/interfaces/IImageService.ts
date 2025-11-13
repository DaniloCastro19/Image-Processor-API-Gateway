import { DetectObjectResponse, EnhanceImageResponse } from "../dtos/ImageDTOs";
import { Image } from "../models/ImageEntity";
export interface IImageService {
    detectObjects(images: Image | Image []): Promise<DetectObjectResponse>;
    enhanceImage(images: Image | Image []): Promise<EnhanceImageResponse>;
}
