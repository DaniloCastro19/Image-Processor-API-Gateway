import { Consumer, Producer } from "kafkajs";
import { IImageService } from "../../DomainLayer/interfaces/IImageService";
import { DetectObjects } from "../../ApplicationLayer/useCases/broker/SendImageForDetection";
import KafkaAdapter from "../../InfrastructureLayer/adapters/KafkaAdapter";
import { DetectObjectResponse, DetectObjectsRequest } from "../../DomainLayer/dtos/ImageDTOs";
import { randomUUID } from "crypto";
import { Image } from "../../DomainLayer/models/ImageEntity";

export class ImageService implements IImageService{
    private kafkaAdapter: KafkaAdapter = KafkaAdapter.getInstance();
    private producer!:Producer;
    private consumer!:Consumer;
    private detectObjectsUseCase!: DetectObjects;

    constructor() {}
    
    async init() {
        try {
            // Initialize Producer
            this.producer = await this.kafkaAdapter.getProducer();

            // Initialize Admin functions
            this.kafkaAdapter.executeAdminInitFunctions();

            // Initialize Consumer
            this.consumer = await this.kafkaAdapter.getConsumer();

            // Initialize Use Cases
            this.detectObjectsUseCase = new DetectObjects(this.producer, this.consumer);
            
        } catch (error) {
            console.error(`Error initializing service ${error}`);
        }
    }

    async detectObjects(images: Image | Image []): Promise<DetectObjectResponse> {
        
        const imageArray = Array.isArray(images) ? images : [images];

        const request: DetectObjectsRequest = {
            requestId: randomUUID(),
            // userId: "user1" -> While CQRS is ready this is commented, but must have.
            images: imageArray.map(img => ({
                imageData: img.imageData
            }))
        };
        return await this.detectObjectsUseCase.execute(request);
    }
}
