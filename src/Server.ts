import { randomUUID } from "crypto";
import express from "express";
import { Server as SocketIOServer, Socket } from "socket.io";
import http from "http";
import GameClient from "./game/GameClient";
import GameManager from "./game/GameManager";

export default class Server {
    private _app: express.Application;
    private _httpServer: http.Server;
    private _io: SocketIOServer;
    private _gameManager: GameManager;
    private _clients: Map<string, GameClient>;
    private _port: number;

    constructor(port: number = 3000) {
        this._port = port;
        this._clients = new Map();
        this._gameManager = new GameManager();
        
        this._app = express();
        this._httpServer = http.createServer(this._app);
        this._io = new SocketIOServer(this._httpServer, {
            cors: {
                origin: "*",
                methods: ["GET", "POST"]
            }
        });
        this._io.on("connection", (socket: Socket) => this.onClientConnected(socket));
    }

    public start(): void {
        this._httpServer.listen(this._port, () => {
            console.log(`Server started on port ${this._port}`);
        });
    }

    public stop(): void {
        this._io.close();
        this._httpServer.close();
        this._clients.clear();
        console.log("Server stopped");
    }

    private onClientConnected(socket: Socket): void {
        const clientID: string = randomUUID();
        const client = new GameClient(clientID, socket, this._gameManager);
        this._clients.set(clientID, client);
        this._setupClientEvents(socket,clientID);
    }

    private _setupClientEvents(socket: Socket, clientID: string): void {
        console.log(`Client connected: ${clientID}`);

        socket.on("message", (data) => {
            try {
                const message = typeof data === "string" ? JSON.parse(data) : data;
                this._handleClientMessage(clientID, message);
            } catch (error) {
                console.error(`Error parsing message from ${clientID}:`, error);
                socket.disconnect();
            }
        });

        socket.on("disconnect", () => {
            this._clients.delete(clientID);
            console.log(`Client disconnected: ${clientID}`);
        });
    }

    private _handleClientMessage(clientID: string, message: any): void {
        const client = this._clients.get(clientID);
        
        if (!client) {
            console.warn(`Client ${clientID} not found`);
            return;
        }

        const { action, payload } = message;
        
        if (!action) {
            console.warn(`Missing action in message from ${clientID}`);
            return;
        }

        // Delegate to GameClient handler
        client.handleMessage(action, payload || {});
    }
}