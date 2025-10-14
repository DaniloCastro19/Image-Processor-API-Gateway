import { Image } from "src/DomainLayer/entities/interfaces/imageEntity";

export interface IImageRepository {
    send(image: Image):void;
    sendBatch(imageBatch: Image[]):void;
}
