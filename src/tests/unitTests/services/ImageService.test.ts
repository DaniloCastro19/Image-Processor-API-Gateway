import {Consumer, Producer } from 'kafkajs';
import { ImageService } from '../../../ApplicationLayer/services/ImageService';
import * as SendImageForDetection from "../../../ApplicationLayer/useCases/broker/SendImageForDetection";
import * as SendImageForEnhancement from "../../../ApplicationLayer/useCases/broker/SendImageForEnhancement";
import KafkaAdapter from '../../../InfrastructureLayer/adapters/KafkaAdapter';
import { Image } from '../../../DomainLayer/models/ImageEntity';
import { DetectObjectResponse, EnhanceImageResponse } from '../../../DomainLayer/dtos/ImageDTOs';

jest.mock('../../../InfrastructureLayer/adapters/KafkaAdapter');

describe("ImageService", () => {

    let imageService: ImageService;
    let mockKafkaAdapter: jest.Mocked<KafkaAdapter>;
    let mockProducer: jest.Mocked<Producer>;
    let mockConsumer: jest.Mocked<Consumer>;
    let mockDetectObjectsUseCase: { execute: jest.Mock};
    let mockEnhanceImageUseCase: { execute: jest.Mock};

    // !: If entity is extended this must be extended

    const mockRequestId = "example-request-id-123";
    const mockImage: Image = {
        imageUrl: "img1",
        metadata: {
            filename: "test1.png",
            size: 1024,
            format: 'png'
        }
    }

    // !: If entity is extended this must be extended
    const mockResponse: DetectObjectResponse = {
        requestId: "test-request1",
        processingTime: 1500,
        timestamp: new Date().toString(),
        detectedObjects: [{
            label: "person",
            confidence: 0.85,
        }],
        success: true
    }

    // !: If entity is extended this must be extended
    const mockEnhanceResponse: EnhanceImageResponse = {
        requestId: "test-request2",
        processingTime: 2000,
        timestamp: new Date().toString(),
        enhancedImages: [{
            imageData: "enhanced-img1",
            originalImageId: "original-img1",
            enhancementQuality: 0.95
        }],
        success: true
    }

    beforeEach(() => {
        
        mockProducer = {
            send: jest.fn(),
            connect: jest.fn(),
            disconnect: jest.fn()
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any;

        mockConsumer = {
            subscribe: jest.fn(),
            run: jest.fn(),
            connect: jest.fn(),
            disconnect: jest.fn(),
            stop: jest.fn()
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any;

        mockDetectObjectsUseCase = {
            execute: jest.fn()
        }

        mockEnhanceImageUseCase = {
            execute: jest.fn()
        }


        mockKafkaAdapter = {
            getInstance: jest.fn(),
            getProducer: jest.fn().mockResolvedValue(mockProducer),
            getConsumer: jest.fn().mockResolvedValue(mockConsumer),
            executeAdminInitFunctions: jest.fn()
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any;

        // Kafka singleton mock
        (KafkaAdapter.getInstance as jest.Mock).mockReturnValue(mockKafkaAdapter)

        jest.spyOn(SendImageForDetection, 'DetectObjects').mockImplementation(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ()=> mockDetectObjectsUseCase as any
        )

        jest.spyOn(SendImageForEnhancement, 'EnhanceImage').mockImplementation(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ()=> mockEnhanceImageUseCase as any
        )
        imageService = new ImageService();
    });

    afterEach(() => {
        jest.clearAllMocks();
        (SendImageForDetection.DetectObjects as jest.Mock).mockRestore();
        (SendImageForEnhancement.EnhanceImage as jest.Mock).mockRestore();
    });

    // Happy path
    it("should initialize successfully and process single image", async () => {
        
        mockDetectObjectsUseCase.execute.mockResolvedValue(mockResponse);

        await imageService.init();

        expect(mockKafkaAdapter.getProducer).toHaveBeenCalled();
        expect(mockKafkaAdapter.getConsumer).toHaveBeenCalled();
        expect(mockKafkaAdapter.executeAdminInitFunctions).toHaveBeenCalled();

        expect(SendImageForDetection.DetectObjects).toHaveBeenCalledWith(mockProducer, mockConsumer);

        const result = await imageService.detectObjects(mockRequestId, mockImage);

        // !: Carefull her, if entity change or is extended, you must apply those changes here
        expect(mockDetectObjectsUseCase.execute).toHaveBeenCalledWith({
            requestId: expect.any(String), // UUID
            images: [
                {
                    imageUrl: mockImage.imageUrl
                }
            ] 
        });

        expect(result).toEqual(mockResponse);
    });
    
    // Edge case
    it("should handle empy image array by converting to single element array", async () => {
        
        await imageService.init();
        mockDetectObjectsUseCase.execute.mockResolvedValue(mockResponse);

        // Pass single image (not array), service should convert to array
        const result = await imageService.detectObjects(mockRequestId, mockImage);

        // !: Carefull her, if entity change or is extended, you must apply those changes here
        expect(mockDetectObjectsUseCase.execute).toHaveBeenCalledWith({
            requestId: expect.any(String), // UUID
            images: [
                {
                    imageUrl: mockImage.imageUrl
                }
            ] 
        });

        expect(result).toEqual(mockResponse);
    });

    // Error case
    it("should handle initialization errors", async () => {
        const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const initError = new Error("Kafka connection failed");
        mockKafkaAdapter.getProducer.mockRejectedValueOnce(initError);
        
        // should not throw due to try/catch statement
        await expect(imageService.init()).resolves.not.toThrow();

        // Verify error was logged
        expect(mockKafkaAdapter.getProducer).toHaveBeenCalled();
        
        consoleErrorSpy.mockRestore();

        mockDetectObjectsUseCase.execute.mockRejectedValue(new Error("Error: Kafka connection failed"))

        await expect(imageService.detectObjects(mockRequestId, mockImage)).rejects.toThrow();
    });

    // Tests for enhanceImage method
    describe('enhanceImage', () => {
        // Happy path
        it("should initialize successfully and process single image for enhancement", async () => {
            
            mockEnhanceImageUseCase.execute.mockResolvedValue(mockEnhanceResponse);

            await imageService.init();

            expect(mockKafkaAdapter.getProducer).toHaveBeenCalled();
            expect(mockKafkaAdapter.getConsumer).toHaveBeenCalled();
            expect(mockKafkaAdapter.executeAdminInitFunctions).toHaveBeenCalled();

            expect(SendImageForEnhancement.EnhanceImage).toHaveBeenCalledWith(mockProducer, mockConsumer);

            const result = await imageService.enhanceImage(mockRequestId, mockImage);

            // !: Careful here, if entity change or is extended, you must apply those changes here
            expect(mockEnhanceImageUseCase.execute).toHaveBeenCalledWith({
                requestId: expect.any(String), // UUID
                images: [
                    {
                        imageUrl: mockImage.imageUrl
                    }
                ] 
            });

            expect(result).toEqual(mockEnhanceResponse);
        });
        
        // Edge case
        it("should handle empty image array by converting to single element array for enhancement", async () => {
            
            await imageService.init();
            mockEnhanceImageUseCase.execute.mockResolvedValue(mockEnhanceResponse);

            // Pass single image (not array), service should convert to array
            const result = await imageService.enhanceImage(mockRequestId, mockImage);

            // !: Careful here, if entity change or is extended, you must apply those changes here
            expect(mockEnhanceImageUseCase.execute).toHaveBeenCalledWith({
                requestId: expect.any(String), // UUID
                images: [
                    {
                        imageUrl: mockImage.imageUrl
                    }
                ] 
            });

            expect(result).toEqual(mockEnhanceResponse);
        });

        // Error case
        it("should handle enhancement errors", async () => {
            await imageService.init();

            mockEnhanceImageUseCase.execute.mockRejectedValue(new Error("Error: Enhancement service failed"))

            await expect(imageService.enhanceImage(mockRequestId, mockImage)).rejects.toThrow();
        });
    });

});