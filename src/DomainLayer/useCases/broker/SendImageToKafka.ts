
import { Producer, RecordMetadata } from "kafkajs";
import { Image } from "../../entities/models/ImageEntity";
import { envs } from "src/ApplicationLayer/config/environments";

export class SendImageToKafka {
    constructor(private readonly producer: Producer){
    }

    async execute(image: Image): Promise<RecordMetadata[]> {
        return await this.producer.send({
                topic: envs.INDIVIDUAL_IMAGE_TOPIC,
                messages: [{key: image.owner, value: image.src}]
            });;
    }


}
