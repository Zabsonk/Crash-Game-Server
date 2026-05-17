import Server from "./Server";
import dotenv from "dotenv";

// Załaduj zmienne środowiskowe
dotenv.config();

const PORT = parseInt(process.env.PORT || "3000", 10);
const server = new Server(PORT);

// Obsługa sygnałów zamknięcia
process.on("SIGINT", () => {
    console.log("\n📌 Otrzymano sygnał SIGINT, zamykanie serwera...");
    server.stop();
    process.exit(0);
});

process.on("SIGTERM", () => {
    console.log("\n📌 Otrzymano sygnał SIGTERM, zamykanie serwera...");
    server.stop();
    process.exit(0);
});

// Uruchomienie serwera
server.start();
