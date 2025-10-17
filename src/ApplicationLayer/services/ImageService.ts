import { Consumer, Producer, RecordMetadata } from "kafkajs";
import { IImageService } from "src/DomainLayer/interfaces/IImageService";
import { DetectObjects } from "src/ApplicationLayer/useCases/broker/SendImageForDetection";
import KafkaAdapter from "src/InfrastructureLayer/adapters/KafkaAdapter";
import { DetectObjectsRequest } from "src/DomainLayer/dtos/ImageDTOs";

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
            this.consumer = await this.kafkaAdapter.getConsumer()
            
        } catch (error) {
            console.error(`Error initializing Service: ${error}`);
        }
    }

    async detectObjects(image: DetectObjectsRequest[]): Promise<RecordMetadata[]>{
        this.detectObjectsUseCase = new DetectObjects(this.producer, this.consumer);
        return await this.detectObjectsUseCase.execute(image);
    }
}
