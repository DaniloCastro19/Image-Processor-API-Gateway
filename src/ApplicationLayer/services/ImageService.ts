import { Consumer, Producer } from "kafkajs";
import { IImageService } from "../../DomainLayer/interfaces/IImageService";
import { DetectObjects } from "../../ApplicationLayer/useCases/broker/SendImageForDetection";
import { EnhanceImage } from "../../ApplicationLayer/useCases/broker/SendImageForEnhancement";
import KafkaAdapter from "../../InfrastructureLayer/adapters/KafkaAdapter";
import { IMAGE_RESPONSE_TOPICS } from "../config/environments";
import { DetectObjectResponse, DetectObjectsRequest, EnhanceImageResponse, EnhanceImageRequest } from "../../DomainLayer/dtos/ImageDTOs";
import { randomUUID } from "crypto";
import { Image } from "../../DomainLayer/models/ImageEntity";
import WebSocketServerAdapter from "src/InfrastructureLayer/adapters/WebSocketsAdapter";

export class ImageService implements IImageService{
    private kafkaAdapter: KafkaAdapter = KafkaAdapter.getInstance();
    private wsAdapter: WebSocketServerAdapter = WebSocketServerAdapter.getInstance();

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
        const requestId = randomUUID();

        try {
            // Notify start of processing
            await this.wsAdapter.sendProcessingUpdate(
                requestId, 
                'processing', 
                'Starting object detection'
            );

            const request: DetectObjectsRequest = {
                requestId: requestId,
                images: imageArray.map(img=> ({
                    imageUrl: img.imageUrl
                })
            )};
            const result = await this.detectObjectsUseCase.execute(request);
            
            // Notify sucess
            await this.wsAdapter.sendProcessingUpdate(
                requestId, 
                'success', 
                'Object detection completed successfully'
            );
            return result;
        
        } catch (error) {
            // Notify fail
            await this.wsAdapter.sendProcessingUpdate(
                requestId, 
                'failed', 
                'Object detection failed',
                { error: (error as Error).message }
            );
            throw error;
        }
    }

    async enhanceImage(images: Image | Image []): Promise<EnhanceImageResponse> {
        
        const imageArray = Array.isArray(images) ? images : [images];
        const requestId = randomUUID();
        try {
            // Notify start of processing
            await this.wsAdapter.sendProcessingUpdate(
                requestId, 
                'processing', 
                'Starting image enhacenment'
            );
                
            const request: EnhanceImageRequest = {
                requestId: randomUUID(),
                images: imageArray.map(img => ({
                    imageUrl: img.imageUrl
                }))
            };
            const result = await this.enhanceImageUseCase.execute(request);

            // Notify sucess
            await this.wsAdapter.sendProcessingUpdate(
                requestId, 
                'success', 
                'Image enhacenment completed successfully'
            );
            return result;

        } catch (error) {
            // Notify fail
            await this.wsAdapter.sendProcessingUpdate(
                requestId, 
                'failed', 
                'Image enhacenment failed',
                { error: (error as Error).message }
            );
            throw error;
        }
    }
}
