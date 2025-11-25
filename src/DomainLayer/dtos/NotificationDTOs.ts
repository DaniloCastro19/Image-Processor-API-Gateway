export type NotificationStatus = 'processing' | 'success' | 'failed';

export interface NotificationRequest {
    requestId: string;
    userId?: string;
    socketId: string;
    message: string;
    timestamp?: Date;
}

export interface NotificationResponse {
    requestId: string;
    status: NotificationStatus;
    metadata?: Record<string, unknown>;
}

export interface BrokerPendingRequest<T> {
    resolve: (value: T | PromiseLike<T>) => void;
    reject: (reason?: unknown) => void;
    timeout: number;
}
