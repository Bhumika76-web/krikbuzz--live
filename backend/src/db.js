const { Pool } = require("pg");

require("dotenv").config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 15000,
    keepAlive: true,
    keepAliveInitialDelayMillis: 5000
});

// Attach exactly one permanent error listener
// to each newly created database client.
pool.on("connect", (client) => {
    client.on("error", (error) => {
        console.error(
            "[DATABASE] Client error:",
            error.code || error.message
        );
    });
});

// Handle errors from idle pooled connections.
pool.on("error", (error) => {
    console.error(
        "[DATABASE] Pool error:",
        error.code || error.message
    );
});

module.exports = pool;