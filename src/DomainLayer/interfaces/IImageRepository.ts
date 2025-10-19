import { Image } from "../../DomainLayer/models/ImageEntity";

export interface IImageRepository {
    send(image: Image):void;
    sendBatch(imageBatch: Image[]):void;
}
