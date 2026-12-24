const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const matchRoutes = require("./routes/matchRoutes");

require("dotenv").config();

const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(helmet());

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json({
    limit: "16kb"
}));

// Health endpoint
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok"
    });
});

// Authentication endpoints
app.use("/api/auth", authRoutes);
app.use("/api/matches", matchRoutes);

// Unknown endpoint
app.use((req, res) => {
    res.status(404).json({
        message: "Endpoint not found"
    });
});

// Error handling
app.use((error, req, res, next) => {
    const status = error.status || 500;

    res.status(status).json({
        message: status === 400
            ? "Invalid request"
            : "Request could not be completed"
    });
});

module.exports = app;