import { DetectObjects } from "../../../../ApplicationLayer/useCases/broker/SendImageForDetection";
import {Consumer, Producer } from 'kafkajs';
import { IMAGE_PROCESSING_TOPICS, IMAGE_RESPONSE_TOPICS } from "../../../../ApplicationLayer/config/Environments";
import { DetectObjectResponse, DetectObjectsRequest } from "../../../../DomainLayer/dtos/ImageDTOs";

jest.mock('kafkajs');

describe("DetectObjects Use Case", () => {

    let detectObjects: DetectObjects;
    let mockProducer: jest.Mocked<Producer>;
    let mockConsumer: jest.Mocked<Consumer>;
    let mockEachMessageHandler: jest.Mock;

    // !: Extend if Interface is extended
    const mockRequest: DetectObjectsRequest = {
        requestId: "test-request1",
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
        mockEachMessageHandler = jest.fn();
        
        mockProducer = {
            send: jest.fn().mockResolvedValue([
                {
                    topicName: IMAGE_PROCESSING_TOPICS.DETECT_OBJECTS,
                    partition: 0,
                    offset: "1"
                }]),
                connect: jest.fn(),
                disconnect: jest.fn()
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any;

        mockConsumer = {
            subscribe: jest.fn(),
            run: jest.fn().mockImplementation(({ eachMessage }) => {
                mockEachMessageHandler = eachMessage;
            }),
            connect: jest.fn(),
            disconnect: jest.fn(),
            stop: jest.fn()
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any;

        detectObjects = new DetectObjects(mockProducer, mockConsumer);
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.clearAllMocks();
        jest.useRealTimers();
    });

    // Happy path
    it("should successfully send request and receive response", async () => {
        const executePromise = detectObjects.execute(mockRequest);

        expect(mockProducer.send).toHaveBeenCalledWith({
            topic: IMAGE_PROCESSING_TOPICS.DETECT_OBJECTS,
            messages: [{
                key: mockRequest.requestId,
                value: JSON.stringify(mockRequest)
            }]
        });

        
        await mockEachMessageHandler({
            topic: IMAGE_RESPONSE_TOPICS.DETECT_OBJECTS,
            message: {
                value: Buffer.from(JSON.stringify(mockResponse))
            }
        });

        await expect(executePromise).resolves.toEqual(mockResponse);
    });

    // Edge case
    it("should reject with timeout when no response is received", async () => {
        const executePromise = detectObjects.execute(mockRequest);

        jest.advanceTimersByTime(30001);

        await expect(executePromise).rejects.toThrow("Processing timeout: No response from AI Processor");

    });

    // Error case
    it("should handle producer errors", async () => {
        const kafkaError = new Error("Kafka connection failed");
        mockProducer.send.mockRejectedValueOnce(kafkaError);
        const executePromise = detectObjects.execute(mockRequest);

        await expect(executePromise).rejects.toThrow("Kafka connection failed");
        
        expect(detectObjects['pendingRequests'].has(mockRequest.requestId)).toBe(false);

    });

});