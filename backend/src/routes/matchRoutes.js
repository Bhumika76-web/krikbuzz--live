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

const router = express.Router();

router.get("/", listMatches);

router.get("/:id/balls", ballHistory);

router.post(
    "/:id/simulate",
    authenticate,
    requireAdmin,
    simulate
);

module.exports = router;