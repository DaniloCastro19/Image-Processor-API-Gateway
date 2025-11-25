import { NotificationRequest, NotificationResponse } from "../dtos/NotificationDTOs";

export interface INotificationService {
    init(): Promise<void>;
    sendNotification(request: Omit<NotificationRequest, 'requestId' | 'timestamp'>): Promise<NotificationResponse>;
}

