import { RecordMetadata } from "kafkajs";
import { CreateImageDto } from "../dtos/ImageDTOs";

export interface IImageService {
    sendImage(image: CreateImageDto): Promise<RecordMetadata[]>;
    sendImageBatch(imageBatch: CreateImageDto[]):Promise<void>;
}
