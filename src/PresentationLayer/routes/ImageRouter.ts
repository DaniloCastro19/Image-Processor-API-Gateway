/* eslint-disable @typescript-eslint/no-unused-vars */
import { Router } from "express";
import { ImageController } from "../controllers/ImageController";
import { IImageService } from "../../DomainLayer/interfaces/IImageService";
import { Image } from "../../DomainLayer/models/ImageEntity";
import { DetectObjectResponse } from "../../DomainLayer/dtos/ImageDTOs";
import { filesUpload } from "../middleware/binaryFilesSupport";

export function createImageRouter(imageService: IImageService): Router {

    const router = Router();
    const controller = new ImageController(imageService);
    /**
     * POST /images/detect
     * @summary Send a request to detect objects in image(s) with AI processor.
     * @tags Image
     * @consumes multipart/form-data
     * @param {string} image.formData.required - Image file to process - supported formats: jpeg, png.
     * @return {DetectObjectResponse} 200 - List of objects detected
     * @return {object} 400 - No image provided
     * @return {object} 500 - Server error
    */
    router.post('/detect', filesUpload.single('image') ,controller.detectObjects);

    return router;
}
