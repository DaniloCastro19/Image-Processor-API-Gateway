// import { Consumer, Producer } from "kafkajs";
// import { INotificationService } from "../../DomainLayer/interfaces/INotificationService";
// import { SendNotification } from "../../ApplicationLayer/useCases/notifications/SendNotifications";
// import KafkaAdapter from "../../InfrastructureLayer/adapters/KafkaAdapter";
// import { NOTIFICATIONS_TOPICS } from "../config/environments";
// import { NotificationRequest, NotificationResponse } from "../../DomainLayer/dtos/NotificationDTOs";
// import { randomUUID } from "crypto";

// export class NotificationService implements INotificationService {
//     private kafkaAdapter: KafkaAdapter = KafkaAdapter.getInstance();
//     private producer!: Producer;
//     private consumer!: Consumer;
//     private sendNotificationUseCase!: SendNotification;

//     constructor() {}
    
//     async init() {
//         try {
//             // Initialize Producer, Consumer & useCase
//             this.producer = await this.kafkaAdapter.getProducer();

//             this.consumer = await this.kafkaAdapter.getConsumer();

//             this.sendNotificationUseCase = new SendNotification(this.producer);

//             // Subscribe to notification response topic
//             await this.consumer.subscribe({ topic: NOTIFICATIONS_TOPICS.NOTIFICATIONS_RESPONSE});

//             await this.consumer.run({
//                 eachMessage: async ({ topic, message }) => {
//                     if (!message.value) return;
//                     try {
//                         const payload = JSON.parse(message.value.toString());
//                         if (topic === NOTIFICATIONS_TOPICS.NOTIFICATIONS_RESPONSE) {
//                             this.sendNotificationUseCase.handleResponse(payload);
//                         }
//                     } catch (err) {
//                         console.error(`NotificationService error: ${err}`);
//                     }
//                 }
//             });
            
//             console.log("NotificationService initialized successfully");
//         } catch (error) {
//             console.error(` Error initializing NotificationService: ${error}`);
//             throw error;
//         }
//     }

//     async sendNotification(notificationData: Omit<NotificationRequest, 'requestId' | 'timestamp'>): Promise<NotificationResponse> {
//         const request: NotificationRequest = {
//             ...notificationData,
//             requestId: randomUUID(),
//             timestamp: new Date()
//         };

//         return await this.sendNotificationUseCase.execute(request);
//     }
// }