import { NextFunction, Request, Response} from "express";
import { ImageController } from "src/PresentationLayer/controllers/ImageController";
import { IImageService } from "src/DomainLayer/interfaces/IImageService";
import { Image } from "src/DomainLayer/models/ImageEntity";
import { DetectObjectResponse } from "src/DomainLayer/dtos/ImageDTOs";
import { asyncHandler } from "../../../ApplicationLayer/shared/AsyncHandler";
import { DetectObjects } from "src/ApplicationLayer/useCases/broker/SendImageForDetection";



jest.mock('../../../ApplicationLayer/shared/AsyncHandler', () => ({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    asyncHandler: (fn:any) => fn
}));

describe("ImageService", () => {
    
    let imageController: ImageController;
    let mockImageService: jest.Mocked<IImageService>;
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let mockNext: jest.Mocked<NextFunction>;
    let mockJson: jest.Mock;
    let mockStatus: jest.Mock;

    // !: If entity is extended this must be extended
    const mockImage: Image = {
        imageData: "img1",
        metadata: {
            filename: "test1.png",
            size: 1024,
            format: 'png'
        }
    }

    // !: If entity is extended this must be extended
    const mockResponseData: DetectObjectResponse = {
        requestId: "test-request1",
        processingTime: 1500,
        timestamp: new Date().toString(),
        detectedObjects: [{
            label: "person",
            confidence: 0.85,
        }],
        success: true
    }

    
    beforeEach(() => {
    
    // Extend here if the IImageService is extended
    mockImageService = {
        detectObjects: jest.fn(),
        init: jest.fn(),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any;

    mockRequest = {
        body: mockImage
    }

    // Mock response
    mockJson = jest.fn();
    mockStatus = jest.fn().mockReturnValue({ json: mockJson });

    mockResponse = {
        status: mockStatus,
        json: mockJson
    }

    mockNext = jest.fn();

    imageController = new ImageController(mockImageService);
    
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    // Happy path
    it('should process single image successfully and return 200 response', async () => {
        mockImageService.detectObjects.mockResolvedValue(mockResponseData);

        await imageController.detectObjects(
            mockRequest as Request,
            mockResponse as Response,
            mockNext as NextFunction
        );
        
        expect(mockImageService.detectObjects).toHaveBeenCalledWith(mockImage);
        expect(mockStatus).toHaveBeenCalledWith(200);
        expect(mockJson).toHaveBeenCalledWith({
            success: true,
            data: mockResponseData
        });

    });

    // Edge case
    it('should process array of images sucessfully', async () => {
        const imageArray = [mockImage, {...mockImage, ImageData:'base64-image-data-2'}];

        mockRequest.body = imageArray;
        mockImageService.detectObjects.mockResolvedValue(mockResponseData);

        await imageController.detectObjects(
            mockRequest as Request,
            mockResponse as Response,
            mockNext
        );
        
        expect(mockImageService.detectObjects).toHaveBeenCalledWith(imageArray);
        expect(mockStatus).toHaveBeenCalledWith(200);
        expect(mockJson).toHaveBeenCalledWith({
            success: true,
            data: mockResponseData
        });
    });

    // Negative case
    it('should handle service errors and return error response', async () => {
        
        const serviceError = new Error('Service unavailable');
        mockImageService.detectObjects.mockRejectedValue(serviceError);

        // While errorHandler is implemented 
        await imageController.detectObjects(
            mockRequest as Request,
            mockResponse as Response,
            mockNext
        );
        
        expect(mockImageService.detectObjects).toHaveBeenCalledWith(mockImage);
        expect(mockNext).toHaveBeenCalledWith(serviceError);
    });
});
