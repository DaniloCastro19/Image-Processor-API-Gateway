import { Kafka, Producer } from "kafkajs";
import { envs } from "src/ApplicationLayer/config/environments";


export default class KafkaAdapter {
    private static instance: KafkaAdapter;
    private clientId = "PixProBroker";
    private KAFKA_BROKER_CONNECTION_STRING:string = envs.KAFKA_BROKER_CONNECTION_STRING();
    private kafka_broker!: Kafka;
    private producer:Producer | null = null;
    private isConnected: boolean = false;
    
    constructor() {
        
        this.kafka_broker = new Kafka({
            clientId: this.clientId,
            brokers: [this.KAFKA_BROKER_CONNECTION_STRING]
        });
    }

    public static getInstance(): KafkaAdapter {
        if (!KafkaAdapter.instance) {
            KafkaAdapter.instance = new KafkaAdapter();
        }
        return KafkaAdapter.instance;
    }

    public async getProducer(): Promise<Producer> {
        if(!this.producer){
            this.producer = this.kafka_broker.producer();
        }

        if(!this.isConnected){
            try{
                await this.producer.connect();
                this.isConnected = true;
                console.log("Producer connected");
            } catch (error) {
                console.error(`Error connecting producer to Kafka broker: ${error}`);
            }
        }
        return this.producer;
    }

    async disconnect() {
        if(this.producer){
            try{
                await this.producer.disconnect();
                this.isConnected = false;            
                console.log("Producer disconnected");
            } catch (error) {
                console.error(`Error disconnecting producer with from Kafka broker: ${error}`);
            }
        }
    }
}
