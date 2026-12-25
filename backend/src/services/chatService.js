const pool = require("../db");

const { moderateMessage } = require("./moderationService");

const { matchEvents } = require("./matchService");

const MESSAGE_LIMIT = 5;
const WINDOW_MS = 10000;

const userMessages = new Map();

function createError(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
}

function checkRateLimit(userId) {
    const now = Date.now();

    const timestamps = (
        userMessages.get(userId) || []
    ).filter(time => now - time < WINDOW_MS);

    if (timestamps.length >= MESSAGE_LIMIT) {
        throw createError(
            "Too many messages. Please wait before sending again.",
            429
        );
    }

    timestamps.push(now);

    userMessages.set(userId, timestamps);
}

// Remove expired entries to prevent memory growth.
const cleanupTimer = setInterval(() => {
    const now = Date.now();

    for (const [userId, timestamps] of userMessages) {

        const active = timestamps.filter(
            time => now - time < WINDOW_MS
        );

        if (active.length === 0) {
            userMessages.delete(userId);
        } else {
            userMessages.set(userId, active);
        }
    }
}, 30000);

cleanupTimer.unref();

async function sendMessage(user, matchId, text) {

    if (typeof text !== "string") {
        throw createError("Message must be text", 400);
    }

    const message = text.trim();

    if (!message || message.length > 500) {
        throw createError(
            "Message must contain 1 to 500 characters",
            400
        );
    }

    checkRateLimit(user.id);

    const match = await pool.query(
        "SELECT id FROM matches WHERE id = $1",
        [matchId]
    );

    if (match.rows.length === 0) {
        throw createError("Match not found", 404);
    }

    let moderation;

    try {
        moderation = await moderateMessage(message);
    } catch (error) {
        console.error(
            "Moderation unavailable:",
            error.status || error.message
        );

        throw createError(
            "Chat moderation is temporarily unavailable",
            503
        );
    }

    if (!moderation.allowed) {
        throw createError(
            "Message rejected by AI moderation",
            422
        );
    }

    const result = await pool.query(
        `INSERT INTO chat_messages
         (user_id, match_id, text)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [user.id, matchId, message]
    );

    const chat = {
        ...result.rows[0],
        name: user.name,
        role: user.role
    };

    matchEvents.emit("chat", {
        type: "chat",
        matchId,
        message: chat
    });

    return chat;
}

async function getMessages(matchId) {

    const result = await pool.query(
        `SELECT
            c.id,
            c.user_id,
            c.match_id,
            c.text,
            c.created_at,
            u.name,
            u.role
         FROM chat_messages c
         JOIN users u ON u.id = c.user_id
         WHERE c.match_id = $1
         ORDER BY c.id DESC
         LIMIT 50`,
        [matchId]
    );

    return result.rows.reverse();
}

module.exports = {
    sendMessage,
    getMessages,
    checkRateLimit
};