import { RequestHandler } from "express";


export interface IImageController {
    sendImage: RequestHandler;
}
