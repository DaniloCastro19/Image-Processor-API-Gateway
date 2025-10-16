import { Admin, Kafka, Producer } from "kafkajs";
import { envs } from "src/ApplicationLayer/config/Environments";
export default class KafkaAdapter {

    private static instance: KafkaAdapter;
    private clientId = "PixProBroker";
    private KAFKA_BROKER_CONNECTION_STRING:string = envs.KAFKA_BROKER_CONNECTION_STRING();
    private kafka_broker!: Kafka;
    private producer: Producer | null = null;
    private admin: Admin | null = null;
    private isProducerConnected: boolean = false;
    private isAdminConnected: boolean = false;
    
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

        if(!this.isProducerConnected){
            try{
                await this.producer.connect();
                this.isProducerConnected = true;
                console.log("Producer connected");
            } catch (error) {
                console.error(`Error connecting producer to Kafka broker: ${error}`);
            }
        }
        return this.producer;
    }

    public async getAdmin(): Promise<Admin> {
        if(!this.admin){
            this.admin = this.kafka_broker.admin();
        }

        if(!this.isAdminConnected){
            try{
                await this.admin.connect();
                this.isAdminConnected = true;
                console.log("Producer connected");
            } catch (error) {
                console.error(`Error connecting producer to Kafka broker: ${error}`);
            }
        }
        return this.admin;
        
    }

    async disconnect() {
        if(this.producer){
            try{
                await this.producer.disconnect();
                this.isProducerConnected = false;            
                console.log("Producer disconnected");
            } catch (error) {
                console.error(`Error disconnecting producer from Kafka broker: ${error}`);
            }
        }

        if(this.admin){
            try{
                await this.admin.disconnect();
                this.isAdminConnected = false;            
                console.log("Admin disconnected");
            } catch (error) {
                console.error(`Error disconnecting admin from Kafka broker: ${error}`);
            }
        }
    }
}
