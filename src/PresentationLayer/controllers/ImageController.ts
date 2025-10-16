import { asyncHandler } from "src/ApplicationLayer/shared/AsyncHandler";
import { IImageService } from "src/DomainLayer/entities/interfaces/IImageService";
import { Image } from "src/DomainLayer/entities/models/ImageEntity";
import { Request, Response } from "express";
import { IImageController } from "src/DomainLayer/entities/interfaces/IImageController";

export class ImageController implements IImageController{
    constructor(private readonly imageService: IImageService){
    }

    sendImage = asyncHandler(async (req: Request, res: Response) => {
        
        const body = req.body as unknown as Image; 
        const result = await this.imageService.sendImage(body);
        return res.status(200).json({
            success: true,
            data: result
        });
    });
}
