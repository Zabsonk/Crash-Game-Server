import { Socket } from "socket.io";
import GameManager from "./GameManager";

export default class GameClient {
    private _uuid: string;
    private _socket: Socket;
    private _gameManager: GameManager;

    constructor(uuid: string, socket: Socket, gameManager: GameManager) {
        this._uuid = uuid;
        this._socket = socket;
        this._gameManager = gameManager;
        
        this._gameManager.connectPlayer(uuid);
    }

    /**
     * Handle incoming message from client
     */
    handleMessage(action: string, payload: any): void {
        switch (action) {
            case "place_bet":
                this.handlePlaceBet(payload);
                break;
            case "withdraw_bet":
                this.handleWithdrawBet(payload);
                break;
            case "get_balance":
                this.handleGetBalance();
                break;
            default:
                console.warn(`Unknown action: ${action}`);
                this.sendError(`Unknown action: ${action}`);
        }
    }

    /**
     * Handle place bet request
     */
    private handlePlaceBet(payload: any): void {
        const { betAmount } = payload;

        if (typeof betAmount !== "number" || betAmount <= 0) {
            this.sendError("Invalid bet amount");
            return;
        }

        const success = this._gameManager.placeBet(this._uuid, betAmount);
        
        if (success) {
            this.send("bet_placed", {
                betAmount,
                balance: this._gameManager.getPlayerBalance(this._uuid)
            });
        } else {
            this.sendError("Failed to place bet");
        }
    }

    /**
     * Handle withdraw bet request
     */
    private handleWithdrawBet(payload: any): void {
        const success = this._gameManager.withdrawBet(this._uuid);

        if (success) {
            this.send("bet_withdrawn", {
                balance: this._gameManager.getPlayerBalance(this._uuid),
                multiplier: this._gameManager.getCurrentMultiplier()
            });
        } else {
            this.sendError("Failed to withdraw bet");
        }
    }

    /**
     * Handle get balance request
     */
    private handleGetBalance(): void {
        const balance = this._gameManager.getPlayerBalance(this._uuid);
        this.send("balance", { balance });
    }

    /**
     * Send message to client
     */
    public send(event: string, data: any): void {
        this._socket.emit(event, data);
    }

    /**
     * Send error message to client
     */
    public sendError(message: string): void {
        this._socket.emit("error", { message });
    }

    /**
     * Get client UUID
     */
    public getUUID(): string {
        return this._uuid;
    }

    /**
     * Disconnect client
     */
    public disconnect(): void {
        this._gameManager.disconnectPlayer(this._uuid);
        this._socket.disconnect();
    }
}