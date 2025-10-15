import { Router } from "express";
import { ImageController } from "../controllers/ImageController";
import { IImageController } from "src/DomainLayer/entities/interfaces/IImageController";
import { IImageService } from "src/DomainLayer/entities/interfaces/IImageService";

// TODO
export function ImageRouter(): Router {
    const router = Router();

    const controller = new IImageController();

}