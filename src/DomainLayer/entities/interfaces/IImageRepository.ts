import { Image } from "src/DomainLayer/entities/models/ImageEntity";

export interface IImageRepository {
    send(image: Image):void;
    sendBatch(imageBatch: Image[]):void;
}
