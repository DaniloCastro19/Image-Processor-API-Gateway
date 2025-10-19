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
            const body = req.body as Image || Array<Image>;
            const result = await this.imageService.detectObjects(body);
            return res.status(200).json({
                success: true,
                data: result
            });
        } catch(error) {
            next(error);
            return res.status(500).json({
                success: false,
                message: error
            });
        }
    });
}
