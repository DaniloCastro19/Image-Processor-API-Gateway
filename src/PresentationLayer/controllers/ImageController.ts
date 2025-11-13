import { asyncHandler } from "../../ApplicationLayer/shared/AsyncHandler";
import { IImageService } from "../../DomainLayer/interfaces/IImageService";
import { NextFunction, Request, Response } from "express";
import { IImageController } from "../../DomainLayer/interfaces/IImageController";
import { Image } from "../../DomainLayer/models/ImageEntity";

export class ImageController implements IImageController{

    constructor(private readonly imageService: IImageService){
    }
    
    detectObjects = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        try{
            if (!req.file){
                return res.status(400).json({
                success: false,
                message: 'Image not provided.'
                });
            }
            const imageBase64 = req.file.buffer.toString('base64');
            const imageDataUrl =`data:${req.file.mimetype};base64,${imageBase64}`;

            const image: Image = {
                imageData: imageDataUrl
            }
            const result = await this.imageService.detectObjects(image);
            return res.status(200).json({
                success: true,
                data: result
            });
        } catch(error) {
            next(error);
            return res.status(500).json({
                success: false,
                message: (error instanceof Error ? error.message : String(error))
            });
        }
    });

    enhanceImage = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        try{
            if (!req.file){
                return res.status(400).json({
                    success: false,
                    message: 'Image not provided.'
                });
            }
            const imageBase64 = req.file.buffer.toString('base64');
            const imageDataUrl = `data:${req.file.mimetype};base64,${imageBase64}`;

            const image: Image = {
                imageData: imageDataUrl
            };
            const result = await this.imageService.enhanceImage(image);
            return res.status(200).json({
                success: true,
                data: result
            });
        } catch(error) {
            next(error);
            return res.status(500).json({
                success: false,
                message: (error instanceof Error ? error.message : String(error))
            });
        }
    });
}
