import { DetectObjects } from "src/ApplicationLayer/useCases/broker/SendImageForDetection";
import {Consumer, Producer } from 'kafkajs';
import { IMAGE_PROCESSING_TOPICS, IMAGE_RESPONSE_TOPICS } from "src/ApplicationLayer/config/Environments";
import { DetectObjectResponse, DetectObjectsRequest } from "src/DomainLayer/dtos/ImageDTOs";
jest.mock('kafkajs');

describe("DetectObjects Use Case", () => {

    let detectObjects: DetectObjects;
    let mockProducer: jest.Mocked<Producer>;
    let mockConsumer: jest.Mocked<Consumer>;
    let mockEachMessageHandler: jest.Mock;

    // TODO: Extend if Interface is extended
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

    // TODO: Extend if Interface is extended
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

        // TODO: Mock Consumer
    
    });



});