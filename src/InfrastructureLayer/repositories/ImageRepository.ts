import { IImageRepository } from "../entities/interfaces/IBrokerRepository";
import KafkaAdapter from "../adapters/KafkaAdapter";
import { Producer } from "kafkajs";
import { envs } from "src/ApplicationLayer/config/environments";
import { Image } from "src/DomainLayer/entities/interfaces/imageEntity";

export class ImageRepository implements IImageRepository {
    
    private kafkaAdapter: KafkaAdapter = KafkaAdapter.getInstance();
    private producer!:Producer;

    constructor(){
        this.getProducer();
    }

    private async getProducer(): Promise<void> {
        try {
            this.producer = await this.kafkaAdapter.getProducer(); 
        } catch (error) {
            console.log(`Error getting producer on repository: ${error}`);
        }
    }

    async send(image: Image): Promise<string[]> {
        let response: string[] = [];
        try {
            await this.producer.send({
                topic: envs.INDIVIDUAL_IMAGE_TOPIC,
                messages: [{key: image.owner, value: image.src}]
            });

        } catch (error) {
            console.log(`Error getting producer on repository: ${error}`);
        }



        return response

    }

    sendBatch(imageBatch: Image[]): void {
    }
    
}
