const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const matchRoutes = require("./routes/matchRoutes");

require("dotenv").config();

const authRoutes = require("./routes/authRoutes");

const app = express();

if (process.env.TRUST_PROXY === "1") {

    app.set("trust proxy", 1);
}

app.use(helmet());

const allowedOrigins = (
    process.env.CLIENT_URL ||
    "http://localhost:5173"
)
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(cors({

    origin(origin, callback) {

        // Allow server-to-server requests,
        // PowerShell and automated API tests.
        if (!origin) {

            return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {

            return callback(null, true);
        }

        const error = new Error(
            "Origin not allowed"
        );

        error.status = 403;

        return callback(error);
    },

    methods: [
        "GET",
        "POST",
        "OPTIONS"
    ],

    allowedHeaders: [
        "Content-Type",
        "Authorization"
    ]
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