import { WebSocketServer, WebSocket } from "ws";
import { Server as HttpServer } from "http";
import { Server as HttpsServer } from "https";

export default class WebSocketAdapter {
    private static instance: WebSocketAdapter;
    private wss!: WebSocketServer;
    private clients: Map<string, WebSocket> = new Map();

    private constructor() {}

    public static getInstance(): WebSocketAdapter {
        if (!WebSocketAdapter.instance) {
            WebSocketAdapter.instance = new WebSocketAdapter();
        }
        return WebSocketAdapter.instance;
    }

    public initialize(server: HttpServer | HttpsServer): void {
        this.wss = new WebSocketServer({ server });
        this.setupEventHandlers();
        console.log("WebSocket Server initialized");
    }

    private setupEventHandlers(): void {
        this.wss.on('connection', (ws: WebSocket) => {
            const clientId = this.generateClientId();
            this.clients.set(clientId, ws);
            
            console.log(`Client connected: ${clientId}`);

            ws.on('message', (data: Buffer) => {
                this.handleMessage(clientId, data.toString());
            });

            ws.on('close', () => {
                this.handleDisconnection(clientId);
            });

            ws.on('error', (error) => {
                this.handleError(clientId, error);
            });

            this.sendToClient(clientId, JSON.stringify({
                type: 'welcome',
                clientId,
                message: 'Connected to WebSocket server'
            }));
        });
    }

    private handleMessage(clientId: string, data: string): void {
        console.log(`Received from ${clientId}: ${data}`);
        
        try {
            const message = JSON.parse(data);
            
            switch (message.type) {
                case 'subscribe_notifications':
                    console.log("On subscribe notifications");

                    this.handleSubscription(clientId);
                    break;
                default:
                    // Message Echo
                    this.sendToClient(clientId, JSON.stringify({
                        type: 'echo',
                        original: message,
                        timestamp: new Date().toISOString()
                    }));
            }
        } catch (error) {
            // If is not json make a simple echo
            this.sendToClient(clientId, `Data: ${data}`);
            this.handleError(clientId, error as Error)
        }
    }

    private handleSubscription(clientId: string): void {
        console.log(`Client ${clientId} subscribed to notifications`);
        
        this.sendToClient(clientId, JSON.stringify({
            type: 'subscription_confirmed',
            message: 'Successfully subscribed to notifications',
            timestamp: new Date().toISOString()
        }));
    }

    private handleDisconnection(clientId: string): void {
        console.log(`Client disconnected: ${clientId}`);
        this.clients.delete(clientId);
    }

    private handleError(clientId: string, error: Error): void {
        console.error(`WebSocket error for client ${clientId}:`, error);
    }

    // Public methods to send messages
    public sendToClient(clientId: string, message: string): boolean {
        const client = this.clients.get(clientId);
        if (client && client.readyState === WebSocket.OPEN) {
            client.send(message);
            return true;
        }
        return false;
    }

    public broadcast(message: string): void {
        this.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        });
    }

    public getConnectedClients(): string[] {
        return Array.from(this.clients.keys());
    }

    public shutdown(): void {
        this.clients.forEach((client) => {
            client.close();
        });
        this.clients.clear();
        
        if (this.wss) {
            this.wss.close();
        }
        
        console.log("WebSocket Server shut down");
    }

    private generateClientId(): string {
        return `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}