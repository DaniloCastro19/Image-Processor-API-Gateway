import { DetectObjectResponse } from "../dtos/ImageDTOs";
import { Image } from "../models/ImageEntity";
export interface IImageService {
    detectObjects(images: Image | Image []): Promise<DetectObjectResponse>;
}
