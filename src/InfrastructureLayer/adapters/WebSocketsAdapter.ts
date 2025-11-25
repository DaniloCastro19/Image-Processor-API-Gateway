import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import { Server as HttpsServer } from "https";
// import { NotificationService } from "src/ApplicationLayer/services/NotificationService";
// import { NotificationResponse } from "src/DomainLayer/dtos/NotificationDTOs";

export default class WebSocketServerAdapter {
    private static instance: WebSocketServerAdapter;
    private io!: Server;
    // private notificationService!: NotificationService;
    private connectedClients: Map<string, Socket> = new Map(); // socketId -> Socket

    private constructor() {}

    public static getInstance(): WebSocketServerAdapter {
        if (!WebSocketServerAdapter.instance) {
            WebSocketServerAdapter.instance = new WebSocketServerAdapter();
        }
        return WebSocketServerAdapter.instance;
    }

    public async initialize(server: HttpServer | HttpsServer): Promise<void> {
        // this.notificationService = new NotificationService();
        // await this.notificationService.init();
        this.io = new Server(server);

        this.setupConnectionHandlers();
        console.log("WebSocket Server initialized");
    }

    private setupConnectionHandlers(): void {
        this.io.on("connection", (socket: Socket) => {
            console.log(`Client connected: ${socket.id}`);
            this.connectedClients.set(socket.id, socket);

            // Handle client disconnection
            socket.on("disconnect", () => {
                console.log(`Client disconnected: ${socket.id}`);
                this.connectedClients.delete(socket.id);
            });

            // Handle processing status subscription
            socket.on("subscribe_processing", (data: { requestId: string }) => {
                console.log(`Client ${socket.id} subscribed to request: ${data.requestId}`);
                socket.join(`request_${data.requestId}`);
                socket.emit("subscription_confirmed", { 
                    requestId: data.requestId,
                    message: "Subscribed to processing updates"
                });
            });
        });
    }

    // Send updates
    public async sendProcessingUpdate(
        requestId: string, 
        status: 'processing' | 'success' | 'failed', 
        message: string,
        metadata?: Record<string, unknown>
    ): Promise<void> {
        try {

            // Send to clients subscribed
            this.io.to(`request_${requestId}`).emit("processing_update", {
                requestId,
                status,
                message,
                metadata,
                timestamp: new Date()
            });

            console.log(`Processing update sent for request ${requestId}: ${status}`);
        } catch (error) {
            console.error(`Error sending processing update for ${requestId}:`, error);
            throw error;
        }
    }

    // Send to AI processor
    // public async sendNotificationToProcessor(
    //     socketId: string,
    //     message: string
    // ): Promise<NotificationResponse> {
    //     const socket = this.connectedClients.get(socketId);
    //     if (!socket) {
    //         throw new Error(`Client ${socketId} not connected`);
    //     }

    //     return await this.notificationService.sendNotification({
    //         socketId,
    //         message
    //     });
    // }

    public isClientConnected(socketId: string): boolean {
        return this.connectedClients.has(socketId);
    }

    public shutdown(): void {
        if (this.io) {
            this.io.close();
            this.connectedClients.clear();
            console.log("WebSocket Server shut down");
        }
    }
}