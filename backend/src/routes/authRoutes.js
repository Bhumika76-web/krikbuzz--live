const express = require("express");
const { rateLimit } = require("express-rate-limit");

const {
    signup,
    login
} = require("../controllers/authController");

const {
    authenticate
} = require("../middleware/authMiddleware");

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many attempts. Try again later."
    }
});

router.post("/signup", authLimiter, signup);
router.post("/login", authLimiter, login);

router.get("/me", authenticate, (req, res) => {
    res.json({
        user: req.user
    });
});

module.exports = router;