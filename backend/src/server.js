require("dotenv").config();

const http = require("http");
const app = require("./app");
const pool = require("./db");

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

async function startServer() {
    try {
        await pool.query("SELECT 1");

        console.log("PostgreSQL connected successfully");

        server.listen(PORT, () => {
            console.log(`Krikbuzz Live server running on port ${PORT}`);
            console.log(`http://localhost:${PORT}/api/health`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();