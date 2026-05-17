import { IEventManager } from "./IGame";

interface Player {
    uuid: string;
    balance: number;
    currentBet: number;
    multiplier: number;
}

export default class GameManager implements IEventManager {
    private _players: Map<string, Player> = new Map();
    private _roundActive: boolean = false;
    private _roundMultiplier: number = 1.0;
    private _maxMultiplier: number = 100;

    connectPlayer(playerUuid: string, initialBalance: number = 1000): void {
        if (!this._players.has(playerUuid)) {
            this._players.set(playerUuid, {
                uuid: playerUuid,
                balance: initialBalance,
                currentBet: 0,
                multiplier: 1.0
            });
            console.log(`Player connected: ${playerUuid}, balance: ${initialBalance}`);
        }
    }

    disconnectPlayer(uuid: string): void {
        this._players.delete(uuid);
        console.log(`Player disconnected: ${uuid}`);
    }

    placeBet(playerUuid: string, betAmount: number): boolean {
        const player = this._players.get(playerUuid);
        
        if (!player) {
            console.warn(`Player ${playerUuid} not found`);
            return false;
        }

        if (this._roundActive) {
            console.warn(`Cannot place bet during active round`);
            return false;
        }

        if (betAmount <= 0 || betAmount > player.balance) {
            console.warn(`Invalid bet amount: ${betAmount}`);
            return false;
        }

        player.currentBet = betAmount;
        player.balance -= betAmount;
        console.log(`Bet placed: ${playerUuid}, amount: ${betAmount}`);
        return true;
    }

    withdrawBet(playerUuid: string): boolean {
        const player = this._players.get(playerUuid);
        
        if (!player) {
            console.warn(`Player ${playerUuid} not found`);
            return false;
        }

        if (!this._roundActive || this._roundMultiplier < 1.0) {
            console.warn(`Cannot withdraw at this moment`);
            return false;
        }

        const winnings = player.currentBet * this._roundMultiplier;
        player.balance += winnings;
        player.currentBet = 0;
        player.multiplier = this._roundMultiplier;
        
        console.log(`Bet withdrawn: ${playerUuid}, winnings: ${winnings}`);
        return true;
    }

    // Server events
    startRound(): void {
        this._roundActive = true;
        this._roundMultiplier = 1.0;
        console.log(`Round started`);
    }

    endRound(): void {
        this._roundActive = false;
        
        // Process all players who didn't withdraw
        for (const [, player] of this._players) {
            if (player.currentBet > 0) {
                // Player lost their bet
                player.currentBet = 0;
                this.youLost(player.uuid, player.currentBet);
            }
        }
        
        console.log(`🏁 Round ended`);
    }

    youWon(playerUuid: string, amountWon: number): void {
        const player = this._players.get(playerUuid);
        if (player) {
            player.balance += amountWon;
            console.log(`Player ${playerUuid} won: ${amountWon}`);
        }
    }

    youLost(playerUuid: string, amountLost: number): void {
        console.log(`Player ${playerUuid} lost: ${amountLost}`);
    }

    // Utility methods
    updateMultiplier(multiplier: number): void {
        if (multiplier >= 1.0 && multiplier <= this._maxMultiplier) {
            this._roundMultiplier = multiplier;
        }
    }

    getPlayerBalance(playerUuid: string): number | null {
        const player = this._players.get(playerUuid);
        return player ? player.balance : null;
    }

    isRoundActive(): boolean {
        return this._roundActive;
    }

    getCurrentMultiplier(): number {
        return this._roundMultiplier;
    }
}
