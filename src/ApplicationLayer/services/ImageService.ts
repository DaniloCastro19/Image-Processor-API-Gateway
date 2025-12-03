import { Consumer, Producer } from "kafkajs";
import { IImageService } from "../../DomainLayer/interfaces/IImageService.js";
import { DetectObjects } from "../../ApplicationLayer/useCases/broker/SendImageForDetection.js";
import { EnhanceImage } from "../../ApplicationLayer/useCases/broker/SendImageForEnhancement.js";
import { ApplyFilterToImage } from "../../ApplicationLayer/useCases/broker/SendImageForApplyFilter.js";
import KafkaAdapter from "../../InfrastructureLayer/adapters/KafkaAdapter.js";
import { IMAGE_RESPONSE_TOPICS } from "../config/environments.js";
import { DetectObjectResponse, DetectObjectsRequest, EnhanceImageResponse, EnhanceImageRequest, ApplyFilterToImageRequest, ApplyFilterToImageResponse } from "../../DomainLayer/dtos/ImageDTOs.js";
import { Image } from "../../DomainLayer/models/ImageEntity.js";
import WebSocketServerAdapter from "../../InfrastructureLayer/adapters/WebSocketsAdapter.js";

export class ImageService implements IImageService{
    private kafkaAdapter: KafkaAdapter = KafkaAdapter.getInstance();
    private wsAdapter: WebSocketServerAdapter = WebSocketServerAdapter.getInstance();
    private producer!:Producer;
    private consumer!:Consumer;
    private detectObjectsUseCase!: DetectObjects;
    private enhanceImageUseCase!: EnhanceImage;
    private applyFilterUseCase!: ApplyFilterToImage;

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
            this.applyFilterUseCase = new ApplyFilterToImage(this.producer, this.consumer);

            await this.consumer.subscribe({ topic: IMAGE_RESPONSE_TOPICS.DETECT_OBJECTS });
            await this.consumer.subscribe({ topic: IMAGE_RESPONSE_TOPICS.ENHACE_IMAGE });
            await this.consumer.subscribe({ topic: IMAGE_RESPONSE_TOPICS.APPLY_FILTERS });
            await this.consumer.subscribe({ topic: IMAGE_RESPONSE_TOPICS.NOTIFICATIONS_RESPONSE });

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
                            case IMAGE_RESPONSE_TOPICS.APPLY_FILTERS:
                                this.applyFilterUseCase.handleResponse(payload);
                                break;
                            case IMAGE_RESPONSE_TOPICS.NOTIFICATIONS_RESPONSE:
                                // Resend via WS
                                this.wsAdapter.sendProcessingUpdate(
                                    payload.requestId,
                                    payload.status,
                                    payload.message,
                                    {
                                        progress: payload.progress,
                                        ...payload.metadata
                                    }
                                );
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

    async detectObjects(requestId:string, images: Image | Image []): Promise<DetectObjectResponse> {
        const imageArray = Array.isArray(images) ? images : [images];

        const request: DetectObjectsRequest = {
            requestId: requestId,
            images: imageArray.map(img=> ({
                imageUrl: img.imageUrl
            })
        )};
        return await this.detectObjectsUseCase.execute(request);
    }

    async enhanceImage(requestId:string, images: Image | Image []): Promise<EnhanceImageResponse> {
        const imageArray = Array.isArray(images) ? images : [images];
        const request: EnhanceImageRequest = {
            requestId: requestId,
            images: imageArray.map(img => ({
                imageUrl: img.imageUrl
            }))
        };
        return await this.enhanceImageUseCase.execute(request);
    }

    async applyFilterToImage(requestId:string, filterStyle:string, images: Image | Image []): Promise<ApplyFilterToImageResponse> {
        const imageArray = Array.isArray(images) ? images : [images];
        const request: ApplyFilterToImageRequest = {
            requestId: requestId,
            images: imageArray.map(img => ({
                imageUrl: img.imageUrl
            })),
            style: filterStyle
        };
        return await this.applyFilterUseCase.execute(request);
    }
}
