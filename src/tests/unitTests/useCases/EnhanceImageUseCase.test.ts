import { EnhanceImage } from "../../../ApplicationLayer/useCases/broker/SendImageForEnhancement";
import {Consumer, Producer } from 'kafkajs';
import { IMAGE_PROCESSING_TOPICS } from "../../../ApplicationLayer/config/environments";
import { EnhanceImageResponse, EnhanceImageRequest } from "../../../DomainLayer/dtos/ImageDTOs";

jest.mock('kafkajs');

describe("EnhanceImage Use Case", () => {

    let enhanceImage: EnhanceImage;
    let mockProducer: jest.Mocked<Producer>;
    let mockConsumer: jest.Mocked<Consumer>;

    // !: Extend if Interface is extended
    const mockRequest: EnhanceImageRequest = {
        requestId: "test-request2",
        images: [
            {
                imageData: "img1",
                metadata: {
                    filename: "test1.png",
                    size: 1024,
                    format: 'png'
                }
            }
        ]
    }

    // !: Extend if Interface is extended
    const mockResponse: EnhanceImageResponse = {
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
            send: jest.fn().mockResolvedValue([
                {
                    topicName: IMAGE_PROCESSING_TOPICS.ENHACE_IMAGE,
                    partition: 0,
                    offset: "1"
                }]),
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

        enhanceImage = new EnhanceImage(mockProducer, mockConsumer);
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.clearAllMocks();
        jest.useRealTimers();
    });

    // Happy path
    it("should successfully send request and receive response", async () => {
        const executePromise = enhanceImage.execute(mockRequest);

        expect(mockProducer.send).toHaveBeenCalledWith({
            topic: IMAGE_PROCESSING_TOPICS.ENHACE_IMAGE,
            messages: [{
                key: mockRequest.requestId,
                value: JSON.stringify(mockRequest)
            }]
        });

        
        // Simulate dispatcher delivering the response to the use case
        enhanceImage.handleResponse(mockResponse);

        await expect(executePromise).resolves.toEqual(mockResponse);
    });

    // Edge case
    it("should reject with timeout when no response is received", async () => {
        const executePromise = enhanceImage.execute(mockRequest);

        jest.advanceTimersByTime(30001);

        await expect(executePromise).rejects.toThrow("Processing timeout: No response from AI Processor");

    });

    // Error case
    it("should handle producer errors", async () => {
        const kafkaError = new Error("Kafka connection failed");
        mockProducer.send.mockRejectedValueOnce(kafkaError);
        const executePromise = enhanceImage.execute(mockRequest);

        await expect(executePromise).rejects.toThrow("Kafka connection failed");
        
        expect(enhanceImage['pendingRequests'].has(mockRequest.requestId)).toBe(false);

    });

});