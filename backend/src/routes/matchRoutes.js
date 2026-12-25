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

const router = express.Router();

router.get("/", listMatches);

router.get("/:id/balls", ballHistory);

router.post(
    "/:id/predictions",
    authenticate,
    createPrediction
);

router.get(
    "/:id/leaderboard",
    leaderboard
);

router.get(
    "/:id/chat",
    chatHistory
);

router.post(
    "/:id/chat",
    authenticate,
    createMessage
);

router.post(
    "/:id/simulate",
    authenticate,
    requireAdmin,
    simulate
);

module.exports = router;