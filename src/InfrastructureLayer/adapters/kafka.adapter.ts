import { Kafka, Producer } from "kafkajs";


export default class KafkaAdapter {

    kafka_broker!: Kafka;

    producer!:Producer;
    constructor(clientId:string, brokers: string[]) {
        this.kafka_broker = new Kafka({
            clientId: clientId,
            brokers: brokers
        });
        this.producer = this.kafka_broker.producer();
        this.connect();

    }

    async connect() {
        try{
            await this.producer.connect();
            console.log("Producer connected");
        } catch (error) {
            console.error(`Error connecting producer to Kafka broker: ${error}`);
        }
    }

    async disconnect() {
        try{
            await this.producer.disconnect();
            console.log("Producer disconnected");
        } catch (error) {
            console.error(`Error disconnecting producer with from Kafka broker: ${error}`);
        }
    }
}
