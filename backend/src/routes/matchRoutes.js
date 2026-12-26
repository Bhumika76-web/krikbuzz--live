const express = require("express");

const {
    listMatches,
    ballHistory,
    simulate
} = require("../controllers/matchController");

const {
    authenticate,
    requireAdmin
} = require("../middleware/authMiddleware");

const {
    createPrediction,
    leaderboard
} = require("../controllers/predictionController");

const {
    createMessage,
    chatHistory
} = require("../controllers/chatController");

const {
    askAI
} = require("../controllers/aiController");

const {
    rateLimit
} = require("express-rate-limit");

const router = express.Router();

const askLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many AI questions. Please try again later."
    }
});

// Live matches
router.get("/", listMatches);

router.get("/:id/balls", ballHistory);

// Predictions
router.post(
    "/:id/predictions",
    authenticate,
    createPrediction
);

router.get("/:id/leaderboard", leaderboard);

// Chat
router.get("/:id/chat", chatHistory);

router.post(
    "/:id/chat",
    authenticate,
    createMessage
);

// Ask AI
router.post(
    "/:id/ask",
    askLimiter,
    askAI
);

// Admin simulation
router.post(
    "/:id/simulate",
    authenticate,
    requireAdmin,
    simulate
);

module.exports = router;