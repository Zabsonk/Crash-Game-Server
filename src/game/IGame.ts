export interface IEventManager {
    // player events
    connectPlayer(playerUuid: string, initialBalance?: number): void;
    disconnectPlayer(uuid: string): void;

    placeBet(playerUuid: string, betAmount: number): boolean;
    withdrawBet(playerUuid: string): boolean;

    // servers events
    startRound(): void;
    endRound(): void;
    youWon(playerUuid: string, amountWon: number): void;
    youLost(playerUuid: string, amountLost: number): void;
}