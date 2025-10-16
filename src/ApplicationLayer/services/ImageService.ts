import { Admin, ITopicConfig, Producer, RecordMetadata } from "kafkajs";
import { IImageService } from "src/DomainLayer/interfaces/IImageService";
import { GetKafkaProducer } from "src/ApplicationLayer/useCases/broker/GetKafkaProducer";
import { DetectObjects } from "src/ApplicationLayer/useCases/broker/SendImageToKafka";
import KafkaAdapter from "src/InfrastructureLayer/adapters/KafkaAdapter";
import { DetectObjectsRequest } from "src/DomainLayer/dtos/ImageDTOs";
import { IMAGE_PROCESSING_TOPICS } from "../config/Environments";

export class ImageService implements IImageService{
    
    private kafkaAdapter: KafkaAdapter = KafkaAdapter.getInstance();
    private producer!:Producer;
    private admin!:Admin;
    private detectObjectsUseCase!: DetectObjects;
    private getProducerUseCase!: GetKafkaProducer;
    
    constructor() {}
    
    async init() {
        try {
            // Initialize Producer
            this.producer = await this.kafkaAdapter.getProducer();

            // Initialize Admin functions
            this.admin = await this.kafkaAdapter.getAdmin();

            // Topics creation 
            const initTopics: ITopicConfig [] =
            [{
                topic: IMAGE_PROCESSING_TOPICS.DETECT_OBJECTS,
            },{
                topic: IMAGE_PROCESSING_TOPICS.APPLY_EFFECTS,
            },{
                topic: IMAGE_PROCESSING_TOPICS.ENHACE_IMAGE,
            }];

            const topicsCreated = await this.admin.createTopics({topics: initTopics});

            console.log(`Topics Created: ${topicsCreated}`);
            
        } catch (error) {
            console.error(`Error initializing Service: ${error}`);
        }
    }

    async detectObjects(image: DetectObjectsRequest[]): Promise<RecordMetadata[]>{
        this.detectObjectsUseCase = new DetectObjects(this.producer);
        return await this.detectObjectsUseCase.execute(image);
    }
}
