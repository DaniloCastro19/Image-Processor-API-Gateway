import { NextFunction, Request, Response} from "express";
import type { Express } from "express";
import { ImageController } from "../../../PresentationLayer/controllers/ImageController";
import { IImageService } from "../../../DomainLayer/interfaces/IImageService";
import { Image } from "../../../DomainLayer/models/ImageEntity";
import { DetectObjectResponse } from "../../../DomainLayer/dtos/ImageDTOs";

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
    const mockFile = {
        fieldname: 'image',
        originalname: 'test.png',
        encoding: '7bit',
        mimetype: 'image/png',
        buffer: Buffer.from('fake-image-data'),
        size: 1024,
        destination: '',
        filename: 'test.png',
        path: ''
    } as Express.Multer.File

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
            file: mockFile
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

        const expectedImage: Image = {
            imageData: `data:image/png;base64,${Buffer.from('fake-image-data').toString('base64')}`
        }
        
        expect(mockImageService.detectObjects).toHaveBeenCalledWith(expectedImage);
        expect(mockStatus).toHaveBeenCalledWith(200);
        expect(mockJson).toHaveBeenCalledWith({
            success: true,
            data: mockResponseData
        });
        expect(mockNext).not.toHaveBeenCalled();

    });

    // Edge case
    it('return 400 when no file is provided', async () => {
        mockRequest.file = undefined;

        await imageController.detectObjects(
            mockRequest as Request,
            mockResponse as Response,
            mockNext
        );

        expect(mockStatus).toHaveBeenCalledWith(400);
        expect(mockImageService.detectObjects).not.toHaveBeenCalled();
        expect(mockNext).not.toHaveBeenCalled();

    });

    // Negative case
    it('should handle service errors and return error response', async () => {
        const serviceError = new Error('Service unavailable');
        mockImageService.detectObjects.mockRejectedValue(serviceError);

        await imageController.detectObjects(
            mockRequest as Request,
            mockResponse as Response,
            mockNext
        );

        const expectedImage: Image = {
            imageData: `data:image/png;base64,${Buffer.from('fake-image-data').toString('base64')}`
        }
        
        expect(mockImageService.detectObjects).toHaveBeenCalledWith(expectedImage);
        expect(mockNext).toHaveBeenCalledWith(serviceError);
        expect(mockStatus).toHaveBeenCalledWith(500);
        expect(mockJson).toHaveBeenCalledWith({
            success: false,
            message: serviceError.message
        });
    });
});
