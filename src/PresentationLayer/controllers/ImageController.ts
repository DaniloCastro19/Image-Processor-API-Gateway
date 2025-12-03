import { asyncHandler } from "../../ApplicationLayer/shared/AsyncHandler.js";
import { IImageService } from "../../DomainLayer/interfaces/IImageService.js";
import { NextFunction, Request, Response } from "express";
import { IImageController } from "../../DomainLayer/interfaces/IImageController.js";
import { Image } from "../../DomainLayer/models/ImageEntity.js";

export class ImageController implements IImageController{

    constructor(private readonly imageService: IImageService){
    }
    
    detectObjects = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        try{
            const {requestId, imageUrl} = req.body;

            if (!imageUrl || !requestId){
                return res.status(400).json({
                success: false,
                message: 'ImageUrl or requestId not provided.'
                });
            }
            
            const image: Image = {
                imageUrl: imageUrl
            }
            const result = await this.imageService.detectObjects(requestId, image);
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
            const {requestId, imageUrl} = req.body;

            if (!imageUrl || !requestId){
                return res.status(400).json({
                    success: false,
                    message: 'ImageUrl or requestId not provided.'
                });
            }

            const image: Image = {
                imageUrl: imageUrl
            }

            const result = await this.imageService.enhanceImage(requestId, image);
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

    applyFilterToImage = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
        try{
            const {requestId, imageUrl, style} = req.body;

            if (!imageUrl || !requestId){
                return res.status(400).json({
                    success: false,
                    message: 'ImageUrl or requestId not provided.'
                });
            }

            const image: Image = {
                imageUrl: imageUrl
            }

            //const style: string = req.body.style || "";
            console.log(`Applying filter style: ${style} to image: ${imageUrl}`);
            const result = await this.imageService.applyFilterToImage(requestId, style, image);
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
