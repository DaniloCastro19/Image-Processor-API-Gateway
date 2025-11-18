import { Image } from "../../../../DomainLayer/models/ImageEntity";

export interface IImageWriteRepository {
    send(image: Image):void;
    sendBatch(imageBatch: Image[]):void;
}
