import { Consumer, Producer } from "kafkajs";
import { IMAGE_PROCESSING_TOPICS } from "../../config/environments.js";
import { ApplyFilterToImageResponse, ApplyFilterToImageRequest, BrokerPendingRequest } from "../../../DomainLayer/dtos/ImageDTOs.js";

export class ApplyFilterToImage {

    private pendingRequests = new Map<string, BrokerPendingRequest<ApplyFilterToImageResponse>>();
    
    constructor(
        private readonly producer: Producer,
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        _consumer: Consumer
    ){}

    public handleResponse(response: ApplyFilterToImageResponse) {
        const pendingRequest = this.pendingRequests.get(response.requestId);
        if (pendingRequest) {
            clearTimeout(pendingRequest.timeout);
            pendingRequest.resolve(response);
            this.pendingRequests.delete(response.requestId);
        }
    }

    async execute(request: ApplyFilterToImageRequest): Promise<ApplyFilterToImageResponse> {
        return new Promise((resolve, reject) => {
            // To avoid Orphans Requests
            const timeout = setTimeout(() => {
                this.pendingRequests.delete(request.requestId);
                reject(new Error('Processing timeout: No response from AI Processor'));
            }, 60000);
            this.pendingRequests.set(request.requestId, {resolve, reject, timeout})
        
            this.producer.send({
                topic: IMAGE_PROCESSING_TOPICS.APPLY_FILTERS,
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