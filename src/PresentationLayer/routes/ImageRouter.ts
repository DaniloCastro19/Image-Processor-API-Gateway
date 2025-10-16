import { Router } from "express";
import { ImageController } from "../controllers/ImageController";
import { IImageService } from "src/DomainLayer/interfaces/IImageService";
// TODO
export function createImageRouter(imageService: IImageService): Router {

    const router = Router();

    const controller = new ImageController(imageService);

    router.post('/detect', controller.detectObjects);

    return router;
}
