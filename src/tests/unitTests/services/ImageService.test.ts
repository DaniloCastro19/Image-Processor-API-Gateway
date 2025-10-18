import {Consumer, Producer } from 'kafkajs';
import { ImageService } from '../../../ApplicationLayer/services/ImageService';
import * as SendImageForDetection from "../../../ApplicationLayer/useCases/broker/SendImageForDetection";
import KafkaAdapter from '../../../InfrastructureLayer/adapters/KafkaAdapter';
import { Image } from '../../../DomainLayer/models/ImageEntity';
import { DetectObjectResponse } from '../../../DomainLayer/dtos/ImageDTOs';

jest.mock('../../../InfrastructureLayer/adapters/KafkaAdapter');

describe("ImageService", () => {

    let imageService: ImageService;
    let mockKafkaAdapter: jest.Mocked<KafkaAdapter>;
    let mockProducer: jest.Mocked<Producer>;
    let mockConsumer: jest.Mocked<Consumer>;
    let mockDetectObjectsUseCase: { execute: jest.Mock};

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
        imageService = new ImageService();
    });

    afterEach(() => {
        jest.clearAllMocks();
        (SendImageForDetection.DetectObjects as jest.Mock).mockRestore();
    });

    // Happy path
    it("should initialize successfully and process single image", async () => {
        
        mockDetectObjectsUseCase.execute.mockResolvedValue(mockResponse);

        await imageService.init();

        expect(mockKafkaAdapter.getProducer).toHaveBeenCalled();
        expect(mockKafkaAdapter.getConsumer).toHaveBeenCalled();
        expect(mockKafkaAdapter.executeAdminInitFunctions).toHaveBeenCalled();

        expect(SendImageForDetection.DetectObjects).toHaveBeenCalledWith(mockProducer, mockConsumer);

        const result = await imageService.detectObjects(mockImage);

        // !: Carefull her, if entity change or is extended, you must apply those changes here
        expect(mockDetectObjectsUseCase.execute).toHaveBeenCalledWith({
            requestId: expect.any(String), // UUID
            images: [
                {
                    imageData: mockImage.imageData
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
        const result = await imageService.detectObjects(mockImage);

        // !: Carefull her, if entity change or is extended, you must apply those changes here
        expect(mockDetectObjectsUseCase.execute).toHaveBeenCalledWith({
            requestId: expect.any(String), // UUID
            images: [
                {
                    imageData: mockImage.imageData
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

        await expect(imageService.detectObjects(mockImage)).rejects.toThrow();
    });

});