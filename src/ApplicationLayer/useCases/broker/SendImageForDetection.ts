
import { Consumer, Producer, RecordMetadata } from "kafkajs";
import { IMAGE_PROCESSING_TOPICS } from "../../config/Environments";
import { DetectObjectsRequest } from "src/DomainLayer/dtos/ImageDTOs";

export class DetectObjects {

    private response! : RecordMetadata[];
    
    constructor(
        private readonly producer: Producer,
        private readonly consumer: Consumer
    ){
    }

    async execute(images: DetectObjectsRequest[]): Promise<RecordMetadata[]> {
        try {
            this.response = await this.producer.send({
                topic: IMAGE_PROCESSING_TOPICS.DETECT_OBJECTS,
                messages: [{key: "requestId", value: JSON.stringify(images)}]
            }
            );
        } catch (error) {
            console.error(error);
            throw new Error("Error on use case Detect Objects");
        } 
        return this.response;
    }
}
