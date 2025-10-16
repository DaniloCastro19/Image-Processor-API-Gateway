import { Admin, ITopicConfig, Producer, RecordMetadata } from "kafkajs";
import { IImageService } from "src/DomainLayer/interfaces/IImageService";
import { GetKafkaProducer } from "src/ApplicationLayer/useCases/broker/GetKafkaProducer";
import { SendImageToKafka } from "src/ApplicationLayer/useCases/broker/SendImageToKafka";
import KafkaAdapter from "src/InfrastructureLayer/adapters/KafkaAdapter";
import { CreateImageDto } from "src/DomainLayer/dtos/ImageDTOs";
import { envs } from "../config/Environments";

export class ImageService implements IImageService{
    
    private kafkaAdapter: KafkaAdapter = KafkaAdapter.getInstance();
    private producer!:Producer;
    private admin!:Admin;
    private sendImageToKafkaUseCase!: SendImageToKafka;
    private getProducerUseCase!: GetKafkaProducer;
    
    constructor() {}
    
    async init() {
        // Initialize Producer
        this.producer = await this.kafkaAdapter.getProducer();

        // Initialize Admin functions
        this.admin = await this.kafkaAdapter.getAdmin();

        const initTopics: ITopicConfig [] =
        [{
            topic: envs.INDIVIDUAL_IMAGE_TOPIC,
        },{
            topic: envs.BATCH_IMAGE_TOPIC,
        }];
        const topicsCreated = await this.admin.createTopics({topics: initTopics});

        console.log(`Topics Created: ${topicsCreated}`);
        
    }

    async sendImage(image: CreateImageDto): Promise<RecordMetadata[]>{
        this.sendImageToKafkaUseCase = new SendImageToKafka(this.producer);
        return await this.sendImageToKafkaUseCase.execute(image);
    }

    async sendImageBatch(imageBatch: CreateImageDto[]): Promise<void> {
        console.log(imageBatch);
    };
}
