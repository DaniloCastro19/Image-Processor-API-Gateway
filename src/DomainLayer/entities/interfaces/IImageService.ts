import { RecordMetadata } from "kafkajs";
import { Image } from "../models/ImageEntity";

export interface IImageService {
    sendImage(image: Image): Promise<RecordMetadata[]>;
    sendImageBatch(imageBatch: Image[]):Promise<void>;
}
