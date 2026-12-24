require("dotenv").config();

const http = require("http");
const app = require("./app");
const pool = require("./db");

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

async function startServer() {
    try {
        if (
            !process.env.JWT_SECRET ||
            process.env.JWT_SECRET.length < 32
        ) {
            throw new Error("A secure JWT_SECRET is required");
        }

        await pool.query("SELECT 1");

        console.log("PostgreSQL connected successfully");

        server.listen(PORT, "0.0.0.0", () => {
            console.log(`Krikbuzz Live server running on port ${PORT}`);
            console.log(`http://localhost:${PORT}/api/health`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();