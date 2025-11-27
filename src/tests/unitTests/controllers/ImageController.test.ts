import { NextFunction, Request, Response} from "express";
import { ImageController } from "../../../PresentationLayer/controllers/ImageController";
import { IImageService } from "../../../DomainLayer/interfaces/IImageService";
import { Image } from "../../../DomainLayer/models/ImageEntity";
import { DetectObjectResponse, EnhanceImageResponse } from "../../../DomainLayer/dtos/ImageDTOs";

jest.mock('../../../ApplicationLayer/shared/AsyncHandler', () => ({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    asyncHandler: (fn:any) => fn
}));


describe("ImageController", () => {
    
    let imageController: ImageController;
    let mockImageService: jest.Mocked<IImageService>;
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let mockNext: jest.Mocked<NextFunction>;
    let mockJson: jest.Mock;
    let mockStatus: jest.Mock;

    const mockRequestId = "example-request-id-123";
    const mockImageUrl: string = "https://expample.com/test.jpg";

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

    const enhaceImageMockResponseData: EnhanceImageResponse = {
        requestId: "test-request1",
        processingTime: 1500,
        timestamp: new Date().toString(),
        enhancedImages: [{
            imageData: mockImageUrl,
            enhancementQuality: 1080
        }],
        success: true
    }


    beforeEach(() => {
        // Extend here if the IImageService is extended
        mockImageService = {
            detectObjects: jest.fn(),
            enhanceImage: jest.fn(),
            init: jest.fn(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any;

        mockRequest = {
            body: {
                requestId: mockRequestId,
                imageUrl: mockImageUrl
            }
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
            imageUrl: mockImageUrl
        };
        
        expect(mockImageService.detectObjects).toHaveBeenCalledWith(mockRequestId, expectedImage);
        expect(mockStatus).toHaveBeenCalledWith(200);
        expect(mockJson).toHaveBeenCalledWith({
            success: true,
            data: mockResponseData
        });
        expect(mockNext).not.toHaveBeenCalled();

    });

    // Edge case
    it('return 400 when no file is provided', async () => {
        mockRequest.body = {requestId: mockRequestId};

        await imageController.detectObjects(
            mockRequest as Request,
            mockResponse as Response,
            mockNext
        );
        
        expect(mockJson).toHaveBeenCalledWith({
            success: false,
            message: "ImageUrl or requestId not provided."
        });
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
            imageUrl: mockImageUrl
        }
        
        expect(mockImageService.detectObjects).toHaveBeenCalledWith(mockRequestId, expectedImage);
        expect(mockNext).toHaveBeenCalledWith(serviceError);
        expect(mockStatus).toHaveBeenCalledWith(500);
        expect(mockJson).toHaveBeenCalledWith({
            success: false,
            message: serviceError.message
        });
    });

    it('should enhance image successfully and return 200 response', async () => {
        mockImageService.enhanceImage.mockResolvedValue(enhaceImageMockResponseData);

        await imageController.enhanceImage(
            mockRequest as Request,
            mockResponse as Response,
            mockNext as NextFunction
        );

        const expectedImage: Image = {
            imageUrl: mockImageUrl
        };
        
        expect(mockImageService.enhanceImage).toHaveBeenCalledWith(mockRequestId, expectedImage);
        expect(mockStatus).toHaveBeenCalledWith(200);
        expect(mockJson).toHaveBeenCalledWith({
            success: true,
            data: enhaceImageMockResponseData
        });
        expect(mockNext).not.toHaveBeenCalled();
    });

    it('return 400 when no imageUrl is provided for enhanceImage', async () => {
        mockRequest.body = {requestId: mockRequestId};

        await imageController.enhanceImage(
            mockRequest as Request,
            mockResponse as Response,
            mockNext
        );

        expect(mockStatus).toHaveBeenCalledWith(400);
        expect(mockJson).toHaveBeenCalledWith({
            success: false,
            message: 'ImageUrl or requestId not provided.'
        });
        expect(mockImageService.enhanceImage).not.toHaveBeenCalled();
    });
});
