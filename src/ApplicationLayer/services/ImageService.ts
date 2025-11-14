import { Consumer, Producer } from "kafkajs";
import { IImageService } from "../../DomainLayer/interfaces/IImageService";
import { DetectObjects } from "../../ApplicationLayer/useCases/broker/SendImageForDetection";
import { EnhanceImage } from "../../ApplicationLayer/useCases/broker/SendImageForEnhancement";
import KafkaAdapter from "../../InfrastructureLayer/adapters/KafkaAdapter";
import { IMAGE_RESPONSE_TOPICS } from "../config/environments";
import { DetectObjectResponse, DetectObjectsRequest, EnhanceImageResponse, EnhanceImageRequest } from "../../DomainLayer/dtos/ImageDTOs";
import { randomUUID } from "crypto";
import { Image } from "../../DomainLayer/models/ImageEntity";

export class ImageService implements IImageService{
    private kafkaAdapter: KafkaAdapter = KafkaAdapter.getInstance();
    private producer!:Producer;
    private consumer!:Consumer;
    private detectObjectsUseCase!: DetectObjects;
    private enhanceImageUseCase!: EnhanceImage;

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
            this.enhanceImageUseCase = new EnhanceImage(this.producer, this.consumer);

            // Unified consumer dispatcher: subscribe to response topics once
            await this.consumer.subscribe({ topic: IMAGE_RESPONSE_TOPICS.DETECT_OBJECTS });
            await this.consumer.subscribe({ topic: IMAGE_RESPONSE_TOPICS.ENHACE_IMAGE });

            await this.consumer.run({
                eachMessage: async ({ topic, message }) => {
                    if (!message.value) return;
                    try {
                        const payload = JSON.parse(message.value.toString());
                        switch (topic) {
                            case IMAGE_RESPONSE_TOPICS.DETECT_OBJECTS:
                                this.detectObjectsUseCase.handleResponse(payload);
                                break;
                            case IMAGE_RESPONSE_TOPICS.ENHACE_IMAGE:
                                this.enhanceImageUseCase.handleResponse(payload);
                                break;
                            default:
                                break;
                        }
                    } catch (err) {
                        console.error(`Kafka dispatcher parse/route error: ${err}`);
                    }
                }
            });
            
        } catch (error) {
            console.error(`Error initializing service ${error}`);
        }
        
    }

    async detectObjects(images: Image | Image []): Promise<DetectObjectResponse> {
        const imageArray = Array.isArray(images) ? images : [images];

        const request: DetectObjectsRequest = {
            requestId: randomUUID(),
            images: imageArray.map(img => ({
                imageData: img.imageData
            }))
        };
        return await this.detectObjectsUseCase.execute(request);
    }

    async enhanceImage(images: Image | Image []): Promise<EnhanceImageResponse> {
        
        const imageArray = Array.isArray(images) ? images : [images];

        const request: EnhanceImageRequest = {
            requestId: randomUUID(),
            images: imageArray.map(img => ({
                imageData: img.imageData
            }))
        };
        return await this.enhanceImageUseCase.execute(request);
    }
}
