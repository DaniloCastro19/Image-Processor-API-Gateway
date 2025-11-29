import { Image } from "../../DomainLayer/models/ImageEntity.js";

export interface IImageRepository {
    send(image: Image):void;
    sendBatch(imageBatch: Image[]):void;
}
