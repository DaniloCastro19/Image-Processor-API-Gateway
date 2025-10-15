import { Producer, RecordMetadata } from "kafkajs";
import { IImageService } from "src/DomainLayer/entities/interfaces/IImageService";
import { Image } from "src/DomainLayer/entities/models/ImageEntity";
import { SendImageToKafka } from "src/DomainLayer/useCases/broker/SendImageToKafka";
import KafkaAdapter from "src/InfrastructureLayer/adapters/KafkaAdapter";

export class ImageService implements IImageService{
    
    private kafkaAdapter: KafkaAdapter = KafkaAdapter.getInstance();
    private producer!:Producer;
    
    
    constructor(
        private readonly sendImageToKafkaUseCase: SendImageToKafka
    ) {
        this.getProducer();
    }
    
    private async getProducer(){
        try {
            this.producer = await this.kafkaAdapter.getProducer(); 
        } catch (error) {
            console.log(`Error getting producer on Service: ${error}`);
        }
    }

    async sendImage(image: Image): Promise<RecordMetadata[]>{
        return await this.sendImageToKafkaUseCase.execute(image);
    }

    async sendImageBatch(imageBatch: Image[]): Promise<void> {
        console.log(imageBatch);
    };
}
