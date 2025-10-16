import { asyncHandler } from "src/ApplicationLayer/shared/AsyncHandler";
import { IImageService } from "src/DomainLayer/interfaces/IImageService";
import { Request, Response } from "express";
import { IImageController } from "src/DomainLayer/interfaces/IImageController";
import { DetectObjectsRequest } from "src/DomainLayer/dtos/ImageDTOs";

export class ImageController implements IImageController{
    constructor(private readonly imageService: IImageService){
    }
    
    detectObjects = asyncHandler(async (req: Request, res: Response) => {
        const body = req.body as DetectObjectsRequest[];
        console.log(body);
        
        const result = await this.imageService.detectObjects(body);
        return res.status(200).json({
            success: true,
            data: result
        });
    });
}
