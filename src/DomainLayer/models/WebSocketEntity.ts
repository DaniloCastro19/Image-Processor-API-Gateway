import { Socket } from "socket.io";

// Could change based on images requests logic 
export interface WebSocketNotificationMessage {
    requestId: string
    timestamp: Date;
    userId?: string;
}

export interface WebSocketHandlres {
    onConnection?: (socket: Socket, userId: string) => void;
    onDisnnection?: (socketId: Socket, userId: string) => void;
    onMessage?: (message: WebSocketNotificationMessage, socket: Socket) => void;
    onError?: (error: Error, socket: Socket) => void;
}
