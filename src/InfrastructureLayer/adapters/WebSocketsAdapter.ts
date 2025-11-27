import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import { Server as HttpsServer } from "https";

export default class WebSocketServerAdapter {
    private static instance: WebSocketServerAdapter;
    private io!: Server;
    private connectedClients: Map<string, Socket> = new Map(); // socketId -> Socket

    private constructor() {}

    public static getInstance(): WebSocketServerAdapter {
        if (!WebSocketServerAdapter.instance) {
            WebSocketServerAdapter.instance = new WebSocketServerAdapter();
        }
        return WebSocketServerAdapter.instance;
    }

    public async initialize(server: HttpServer | HttpsServer): Promise<void> {
        this.io = new Server(server);
        this.setupConnectionHandlers();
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
            socket.on("subscribe_updates", (data: { requestId: string }) => {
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
    public sendProcessingUpdate(
        requestId: string, 
        status: 'processing' | 'success' | 'failed', 
        message: string,
        metadata?: Record<string, unknown>
    ): void {
        try {
            // Send to clients subscribed
            this.io.to(`request_${requestId}`).emit("processing_update", {
                requestId,
                status,
                message,
                metadata,
                timestamp: new Date()
            });
            const progress = metadata?.progress ? `(${metadata.progress}%)` : '';
            console.log(`WebSocket update for ${requestId}: ${status} ${progress}`);
        } catch (error) {
            console.error(`Error sending processing update for ${requestId}:`, error);
            throw error;
        }
    }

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