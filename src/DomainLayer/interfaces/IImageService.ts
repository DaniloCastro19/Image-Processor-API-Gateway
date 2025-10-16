import { RecordMetadata } from "kafkajs";
import { DetectObjectsRequest } from "../dtos/ImageDTOs";

export interface IImageService {
    detectObjects(image: DetectObjectsRequest[]): Promise<RecordMetadata[]>;
}
