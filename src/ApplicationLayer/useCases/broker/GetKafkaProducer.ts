
import { Producer  } from "kafkajs";
import KafkaAdapter from "src/InfrastructureLayer/adapters/KafkaAdapter";

export class GetKafkaProducer {
    constructor(private kafkaAdapter: KafkaAdapter){
    }

    async execute(): Promise<Producer> {
        return await this.kafkaAdapter.getProducer();
    }

}
