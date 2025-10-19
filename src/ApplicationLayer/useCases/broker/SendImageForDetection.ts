
import { Consumer, Producer } from "kafkajs";
import { IMAGE_PROCESSING_TOPICS, IMAGE_RESPONSE_TOPICS } from "../../../ApplicationLayer/config/Environments";
import { DetectObjectResponse, DetectObjectsRequest } from "../../../DomainLayer/dtos/ImageDTOs";
import { BrokerPendingRequest } from "../../../DomainLayer/dtos/ImageDTOs";
export class DetectObjects {

    private pendingRequests = new Map<string, BrokerPendingRequest>;
    
    constructor(
        private readonly producer: Producer,
        private readonly consumer: Consumer
    ){
        this.setupResponseConsumer();
    }

    private setupResponseConsumer() {
        this.consumer.subscribe({
            topic: IMAGE_RESPONSE_TOPICS.DETECT_OBJECTS
        });

        this.consumer.run({
            eachMessage: async ({topic, message}) => {
                if (topic === IMAGE_RESPONSE_TOPICS.DETECT_OBJECTS) {
                    if (message.value != null){
                        const response: DetectObjectResponse = JSON.parse(message.value.toString());
                        this.handleResponse(response);
                    }
                }
            }
        });
    }

    private handleResponse(response: DetectObjectResponse) {
        const pendingRequest = this.pendingRequests.get(response.requestId);
        if (pendingRequest) {
            clearTimeout(pendingRequest.timeout);
            pendingRequest.resolve(response);
            this.pendingRequests.delete(response.requestId);
        }
    }

    async execute(request: DetectObjectsRequest): Promise<DetectObjectResponse> {
        return new Promise((resolve, reject) => {
            // To avoid Orphans Requests
            const timeout = setTimeout(() => {
                this.pendingRequests.delete(request.requestId);
                reject(new Error('Processing timeout: No response from AI Processor'));
            }, 30000);
            this.pendingRequests.set(request.requestId, {resolve, reject, timeout})
        
            this.producer.send({
                topic: IMAGE_PROCESSING_TOPICS.DETECT_OBJECTS,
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
