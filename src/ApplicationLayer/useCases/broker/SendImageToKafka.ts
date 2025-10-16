
import { Producer, RecordMetadata } from "kafkajs";
import { envs } from "../../config/Environments";
import { CreateImageDto } from "src/DomainLayer/dtos/ImageDTOs";

export class SendImageToKafka {
    constructor(private readonly producer: Producer){
    }

    async execute(image: CreateImageDto): Promise<RecordMetadata[]> {
        return await this.producer.send({
                topic: envs.INDIVIDUAL_IMAGE_TOPIC,
                messages: [{key: image.owner, value: image.src}]
            });;
    }


}
