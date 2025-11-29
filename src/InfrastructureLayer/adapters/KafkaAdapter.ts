import { randomUUID } from "crypto";
import { Admin, Consumer, ConsumerConfig, ITopicConfig, Kafka, Producer } from "kafkajs";
import { envs, IMAGE_PROCESSING_TOPICS} from "../../ApplicationLayer/config/environments.js";
export default class KafkaAdapter {

    private static instance: KafkaAdapter;
    private clientId = "PixProBroker";
    private KAFKA_BROKER_CONNECTION_STRING:string = envs.KAFKA_BROKER_CONNECTION_STRING();
    private kafka_broker!: Kafka;
    private producer: Producer | null = null;
    private admin: Admin | null = null;
    private consumer: Consumer | null = null;
    private isProducerConnected: boolean = false;
    private isAdminConnected: boolean = false;
    private isConsumerConnected: boolean = false;
    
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

    
    public async getConsumer(): Promise<Consumer> {

        if(!this.consumer){
            const config: ConsumerConfig = {
                groupId: randomUUID()
            }
            this.consumer = this.kafka_broker.consumer(config);
        }

        if(!this.isConsumerConnected){
            try{
                await this.consumer.connect();
                this.isConsumerConnected = true;
                console.log("Consumer connected");
            } catch (error) {
                console.error(`Error connecting consumer to Kafka broker: ${error}`);
            }
        }
        return this.consumer;
    }

    public async executeAdminInitFunctions(): Promise<void> {
        if(!this.admin){
            this.admin = this.kafka_broker.admin();
        }

        if(!this.isAdminConnected){
            try{
                await this.admin.connect();
                this.isAdminConnected = true;
                console.log("Admin connected");
            } catch (error) {
                console.error(`Error connecting admin to Kafka broker: ${error}`);
            }
        }

        // Once connected, init topics
        await this.initTopics();
        
    }

    private async initTopics() : Promise<void>{

        if (this.admin && this.isAdminConnected){

            const initTopics: ITopicConfig [] =
            [{
                topic: IMAGE_PROCESSING_TOPICS.DETECT_OBJECTS,
            },{
                topic: IMAGE_PROCESSING_TOPICS.APPLY_EFFECTS,
            },{
                topic: IMAGE_PROCESSING_TOPICS.ENHACE_IMAGE,
            }];

            try {
                const topicsCreated = await this.admin.createTopics({topics: initTopics});
                console.log(`Topics Created: ${topicsCreated}`);
            } catch (error) {
                console.error("Error creating Kafka topics:", error);
            }
        }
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

        if(this.consumer){
            try{
                await this.consumer.disconnect();
                this.isConsumerConnected = false;            
                console.log("Consumer disconnected");
            } catch (error) {
                console.error(`Error disconnecting consumer from Kafka broker: ${error}`);
            }
        }
    }
}
