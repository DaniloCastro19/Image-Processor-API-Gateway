import { Consumer, Producer } from "kafkajs";
import { IMAGE_PROCESSING_TOPICS } from "../../config/environments.js";
import { EnhanceImageResponse, EnhanceImageRequest, BrokerPendingRequest } from "../../../DomainLayer/dtos/ImageDTOs.js";

export class EnhanceImage {

    private pendingRequests = new Map<string, BrokerPendingRequest<EnhanceImageResponse>>();
    
    constructor(
        private readonly producer: Producer,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        _consumer: Consumer
    ){}

    public handleResponse(response: EnhanceImageResponse) {
        const pendingRequest = this.pendingRequests.get(response.requestId);
        if (pendingRequest) {
            clearTimeout(pendingRequest.timeout);
            pendingRequest.resolve(response);
            this.pendingRequests.delete(response.requestId);
        }
    }

    async execute(request: EnhanceImageRequest): Promise<EnhanceImageResponse> {
        return new Promise((resolve, reject) => {
            // To avoid Orphans Requests
            const timeout = setTimeout(() => {
                this.pendingRequests.delete(request.requestId);
                reject(new Error('Processing timeout: No response from AI Processor'));
            }, 30000);
            this.pendingRequests.set(request.requestId, {resolve, reject, timeout})
        
            this.producer.send({
                topic: IMAGE_PROCESSING_TOPICS.ENHACE_IMAGE,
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