export type NotificationStatus = 'processing' | 'success' | 'failed';

export interface ProcessingNotification {
    requestId: string;
    status: 'processing' | 'success' | 'failed';
    message: string;
    progress?: number;
    metadata?: Record<string, unknown>;
    timestamp: string;
}
