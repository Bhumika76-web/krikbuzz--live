require("dotenv").config();

const http = require("http");
const app = require("./app");
const pool = require("./db");

const {
    startCommentaryWorker
} = require("./services/commentaryService");

const {
    initializeWebSocket
} = require("./websocket/wsServer");

const {
    startSimulator
} = require("./services/simulator");

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function connectDatabase() {
    let attempt = 0;

    while (true) {
        attempt++;

        try {
            await pool.query("SELECT 1");

            console.log(
                "PostgreSQL connected successfully"
            );

            return;

        } catch (error) {
            console.error(
                `[DATABASE] Connection attempt ${attempt} failed:`,
                error.code || error.message || error.name
            );

            const delay = Math.min(
                2000 * Math.pow(2, Math.min(attempt - 1, 4)),
                30000
            );

            console.log(
                `Retrying in ${delay / 1000} seconds...`
            );

            await sleep(delay);
        }
    }
}

async function startServer() {
    try {
        if (
            !process.env.JWT_SECRET ||
            process.env.JWT_SECRET.length < 32
        ) {
            throw new Error(
                "A secure JWT_SECRET is required"
            );
        }

        await connectDatabase();

        initializeWebSocket(server);

        server.listen(PORT, "0.0.0.0", () => {
            console.log(
                `Krikbuzz Live server running on port ${PORT}`
            );

            startCommentaryWorker();

startSimulator("demo");
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
}

server.on("error", (error) => {
    console.error("[SERVER]", error);
    process.exit(1);
});

startServer();