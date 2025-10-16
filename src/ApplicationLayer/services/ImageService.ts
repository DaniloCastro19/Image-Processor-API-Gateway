import { Producer, RecordMetadata } from "kafkajs";
import { IImageService } from "src/DomainLayer/entities/interfaces/IImageService";
import { Image } from "src/DomainLayer/entities/models/ImageEntity";
import { GetKafkaProducer } from "src/DomainLayer/useCases/broker/GetKafkaProducer";
import { SendImageToKafka } from "src/DomainLayer/useCases/broker/SendImageToKafka";
import KafkaAdapter from "src/InfrastructureLayer/adapters/KafkaAdapter";

export class ImageService implements IImageService{
    
    private kafkaAdapter: KafkaAdapter = KafkaAdapter.getInstance();
    private producer!:Producer;
    private sendImageToKafkaUseCase!: SendImageToKafka;
    private getProducerUseCase!: GetKafkaProducer;
    
    constructor(
    ) {

    }
    
    private async getProducer(): Promise<Producer>{
        this.getProducerUseCase = new GetKafkaProducer(this.kafkaAdapter);
        return await this.kafkaAdapter.getProducer();
    }

    async sendImage(image: Image): Promise<RecordMetadata[]>{
        this.producer = await this.getProducer();
        this.sendImageToKafkaUseCase = new SendImageToKafka(this.producer);
        return await this.sendImageToKafkaUseCase.execute(image);
    }

    async sendImageBatch(imageBatch: Image[]): Promise<void> {
        console.log(imageBatch);
    };
}
