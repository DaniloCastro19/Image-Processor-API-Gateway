import { RequestHandler } from "express";

export interface IImageController {
    detectObjects: RequestHandler;
    enhanceImage: RequestHandler;
}
