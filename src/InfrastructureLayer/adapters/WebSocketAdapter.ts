import { Server, Socket } from "socket.io";
import {Server as HttpServer} from "http";
import {Server as HttpsServer} from "https";
import EventEmitter from "events";
import { envs } from "src/ApplicationLayer/config/environments";
import { WebSocketNotificationMessage } from "src/DomainLayer/models/WebSocketEntity";

export default class WebSocketServerAdapter extends EventEmitter{

    private static instance: WebSocketServerAdapter;
    private io!:Server;
    private isInitilizeed: boolean = false;

    private socketToUserMap: Map<string, string> = new Map(); // socketId -> userId
    private userToSocketMap: Map<string, string> = new Map(); // userId -> socketId
    private requestToUserMap: Map<string, string> = new Map(); // requestId -> userId

    constructor(){
        super()
    }

    public static getInstance(): WebSocketServerAdapter {
        if (!WebSocketServerAdapter.instance) {
            WebSocketServerAdapter.instance = new WebSocketServerAdapter();
        }
        return WebSocketServerAdapter.instance;
    }

    public initialize(server: HttpServer | HttpsServer): void{
        if (this.isInitilizeed){
            throw new Error("WebSocket Server already initialized");
        }
        const defaultOptions = {
            cors: {
                origin: envs.CLIENT_HOST_URL,
                methods: ["GET","POST"],
            }
        };

        this.io = new Server(server, defaultOptions);
        this.setUpEventHandlers()
        this.isInitilizeed = true;

        console.log("WebSocket Server initialized");
    }

    private setUpEventHandlers(): void {
        // TODO: Bind Auth middleware

        this.io.on("connection", (socket: Socket) => {
            socket.data.userId = `user_${Date.now()}`;
            const userId = socket.data.userId;

            if (!userId) {
                socket.disconnect();
                return;
            }

            this.registerSession(userId, socket.id);
            console.log(`User ${userId} connected to socket: ${socket.id}`);
            
            // Basic events
            socket.on("disconnect", (reason) => {
                this.handleDisconnection(socket.id, userId, reason);
            });

            socket.on("message", (data) => {
                this.handleMessage(data, socket);
            });

            socket.on("subscribe_notifications", (data) => {
                this.joinRoom(socket.id, `user${userId}`);
                this.handleMessage(data, socket);
                this.emit("subscription_request", {userId, sockeId: socket.id, ...data});
            });

            this.emit("connection_established", {userId, socketId: socket.id});
        });
    }

    private registerSession(userId: string, socketId: string): void {
        this.socketToUserMap.set(socketId, userId);
        this.userToSocketMap.set(userId, socketId);
    }

    private handleMessage(data: WebSocketNotificationMessage, socket:  Socket): void {
        try {
            const message: WebSocketNotificationMessage = {
                ...data,
                userId: socket.data.userId,
                timestamp: new Date()
            }

            this.emit("message_received", message, socket);

        } catch (error) {
            this.handleError(error as Error, socket.id);
        }
    }


    private handleDisconnection(socketId: string, userId: string, reason: string): void {
        console.log(`User ${userId} disconnected - Reason: ${reason}`);
        
        this.socketToUserMap.delete(socketId);
        this.userToSocketMap.delete(userId);

        this.emit("connection_ended", { userId, socketId, reason});
    }

    private handleError(error: Error, socketId: string): void {
        console.error(`WebSocket error on Socket ${socketId}: `, error);
        this.emit("socket_error", error, socketId);
    }

    public joinRoom(socketId: string, roomId: string): boolean {
        const socket = this.io.sockets.sockets.get(socketId);
        if (socket) {
            socket.join(roomId);
            return true;
        }
        return false;
    }

    public leaveRoom(socketId: string, roomId: string): boolean {
        const socket = this.io.sockets.sockets.get(socketId);
        if (socket) {
            socket.leave(roomId);
            return true;
        }
        return false;
    }
   
    public disconnectUser(userId: string): boolean {
    const socketId = this.userToSocketMap.get(userId);
    if (socketId) {
      const socket = this.io.sockets.sockets.get(socketId);
      if (socket) {
        socket.disconnect();
        return true;
      }
    }
    return false;
  }

  public async shutdown(): Promise<void> {
    if (this.io) {
      this.io.close();
      this.socketToUserMap.clear();
      this.userToSocketMap.clear();
      this.requestToUserMap.clear();
      this.isInitilizeed = false;
      console.log("WebSocket Server shut down");
    }
  }

}
