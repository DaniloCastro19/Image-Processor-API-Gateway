
import { Producer, RecordMetadata } from "kafkajs";
import { IMAGE_PROCESSING_TOPICS } from "../../config/Environments";
import { DetectObjectsRequest } from "src/DomainLayer/dtos/ImageDTOs";

export class DetectObjects {
    constructor(private readonly producer: Producer){
    }

    async execute(images: DetectObjectsRequest[]): Promise<RecordMetadata[]> {
        return await this.producer.send({
                topic: IMAGE_PROCESSING_TOPICS.DETECT_OBJECTS,
                messages: [{key: "requestId", value: JSON.stringify(images)}]
            }
        );
    }
}
