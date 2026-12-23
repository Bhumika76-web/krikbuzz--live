const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();

const app = express();

// Middleware
app.use(helmet());

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json({ limit: "16kb" }));

// Mandatory health endpoint
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok"
    });
});

module.exports = app;