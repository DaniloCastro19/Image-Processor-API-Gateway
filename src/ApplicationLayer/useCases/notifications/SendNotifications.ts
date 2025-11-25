import { Producer } from "kafkajs";
import { NOTIFICATIONS_TOPICS } from "../../config/environments";
import { NotificationRequest, NotificationResponse, BrokerPendingRequest } from "../../../DomainLayer/dtos/NotificationDTOs";

export class SendNotification {
    private pendingRequests = new Map<string, BrokerPendingRequest<NotificationResponse>>();
    
    constructor(
        private readonly producer: Producer,
    ) {}

    public handleResponse(response: NotificationResponse) {
        const pendingRequest = this.pendingRequests.get(response.requestId);
        if (pendingRequest) {
            clearTimeout(pendingRequest.timeout);
            pendingRequest.resolve(response);
            this.pendingRequests.delete(response.requestId);
        }
    }

    async execute(request: NotificationRequest): Promise<NotificationResponse> {
        return new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
                this.pendingRequests.delete(request.requestId);
                reject(new Error('Notification timeout: No response from AI Processor'));
            }, 30000) as unknown as number;

            this.pendingRequests.set(request.requestId, { resolve, reject, timeout});
        
            this.producer.send({
                topic: NOTIFICATIONS_TOPICS.NOTIFICATIONS_REQUEST,
                messages: [{
                    key: request.requestId,
                    value: JSON.stringify(request)
                }]
            }).catch(error => {
                clearTimeout(timeout);
                this.pendingRequests.delete(request.requestId);
                reject(error);
            });
        });
    }
}
