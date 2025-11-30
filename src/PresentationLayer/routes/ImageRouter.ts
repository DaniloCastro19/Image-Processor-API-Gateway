import { Router } from "express";
import { ImageController } from "../controllers/ImageController.js";
import { IImageService } from "../../DomainLayer/interfaces/IImageService.js";

export function createImageRouter(imageService: IImageService): Router {

    const router = Router();
    const controller = new ImageController(imageService);
    /**
     * POST /images/detect
     * @summary Send a request to detect objects in image(s) with AI processor.
     * @tags Image
     * @consumes multipart/form-data
     * @param {number} request.body.required - Request  ID
     * @param {Image} request.body.required - Image file to process - supported formats: jpeg, png.
     * @return {DetectObjectResponse} 200 - List of objects detected
     * @return {object} 400 - No image provided
     * @return {object} 500 - Server error
    */
    router.post('/detect', controller.detectObjects);

    /**
     * POST /images/enhance
     * @summary Enhance image quality using AI processor.
     * @tags Image
     * @consumes multipart/form-data
     * @param {number} request.body.required - Request  ID
     * @param {Image} request.body.required - Image file to process - supported formats: jpeg, png.
     * @return {EnhanceImageResponse} 200 - Success response
     * @return {object} 400 - No image provided
     * @return {object} 500 - Server error
    */
    router.post('/enhance', controller.enhanceImage);

    /**
     * POST /images/enhance
     * @summary Apply filters using AI processor.
     * @tags Image
     * @consumes multipart/form-data
     * @param {number} request.body.required - Request  ID
     * @param {Image} request.body.required - Image file to process - supported formats: jpeg, png.
     * @return {EnhanceImageResponse} 200 - Success response
     * @return {object} 400 - No image provided
     * @return {object} 500 - Server error
    */
    router.post('/filter', controller.applyFilterToImage);

    return router;
}
