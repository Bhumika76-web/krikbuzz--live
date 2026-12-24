const jwt = require("jsonwebtoken");
const pool = require("../db");

async function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Authentication required"
        });
    }

    const token = authHeader.split(" ")[1];

    let decoded;

    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );
    } catch {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }

    try {
        const result = await pool.query(
            `SELECT id, name, email, role
             FROM users WHERE id = $1`,
            [decoded.id]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        req.user = result.rows[0];

        next();

    } catch (error) {
        return res.status(500).json({
            message: "Authentication service unavailable"
        });
    }
}

function requireAdmin(req, res, next) {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            message: "Admin access required"
        });
    }

    next();
}

module.exports = {
    authenticate,
    requireAdmin
};