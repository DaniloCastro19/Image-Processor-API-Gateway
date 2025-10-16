import { Router } from "express";
import { ImageController } from "../controllers/ImageController";
import { IImageService } from "src/DomainLayer/entities/interfaces/IImageService";
// TODO
export function createImageRouter(imageService: IImageService): Router {

    const router = Router();

    const controller = new ImageController(imageService);

    router.post('/', controller.sendImage);

    return router;
}
