/* eslint-disable @typescript-eslint/no-unused-vars */
import { Router } from "express";
import { ImageController } from "../controllers/ImageController";
import { IImageService } from "../../DomainLayer/interfaces/IImageService";
import { Image } from "../../DomainLayer/models/ImageEntity";
import { DetectObjectResponse } from "../../DomainLayer/dtos/ImageDTOs";
import { validateDetectRequest } from "../middleware/validators";

export function createImageRouter(imageService: IImageService): Router {

    const router = Router();

    const controller = new ImageController(imageService);
    /**
     * POST /images/detect
     * @summary Send a request to detect objects in image(s) with AI processor.
     * @tags Image
     * @param {Image[]} request.body.required - Image(s) to send
     * @return {DetectObjectResponse} 200 - List of objects detected
     * @return {object} 500 - Error del servidor
    */
    router.post('/detect', validateDetectRequest, controller.detectObjects);

    return router;
}
