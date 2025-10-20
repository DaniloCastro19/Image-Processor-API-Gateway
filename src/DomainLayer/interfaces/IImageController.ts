import { RequestHandler } from "express";

export interface IImageController {
    detectObjects: RequestHandler;
}
