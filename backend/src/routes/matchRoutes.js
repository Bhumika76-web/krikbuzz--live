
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

const router = express.Router();

// Live cricket endpoints
router.get("/", listMatches);
router.get("/:id/balls", ballHistory);

// Prediction endpoints
router.post(
    "/:id/predictions",
    authenticate,
    createPrediction
);

router.get(
    "/:id/leaderboard",
    leaderboard
);

// Admin endpoint
router.post(
    "/:id/simulate",
    authenticate,
    requireAdmin,
    simulate
);

module.exports = router;
