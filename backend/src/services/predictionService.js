
const pool = require("../db");

const {
    isInningsComplete
} = require("./cricketEngine");

const BUCKETS = ["0-5", "6-10", "11+"];

function createError(message, status) {
    const error = new Error(message);
    error.status = status;
    return error;
}

// Convert actual runs into a prediction bucket.
function getBucket(runs) {
    if (runs <= 5) return "0-5";
    if (runs <= 10) return "6-10";
    return "11+";
}

// Calculate prediction points.
function calculatePoints(predicted, actual) {
    const difference = Math.abs(
        BUCKETS.indexOf(predicted) -
        BUCKETS.indexOf(actual)
    );

    if (difference === 0) return 10;
    if (difference === 1) return 3;

    return 0;
}

// Submit a fan's prediction.
async function submitPrediction(
    userId,
    matchId,
    innings,
    over,
    bucket
) {
    if (
        !Number.isInteger(innings) ||
        ![1, 2].includes(innings) ||
        !Number.isInteger(over) ||
        over < 1 ||
        over > 20 ||
        !BUCKETS.includes(bucket)
    ) {
        throw createError("Invalid prediction", 400);
    }

    const client = await pool.connect();
    let releaseError;

    try {
        await client.query("BEGIN");

        // Lock the match against concurrent simulation.
        const result = await client.query(
            `SELECT *
             FROM matches
             WHERE id = $1
             FOR UPDATE`,
            [matchId]
        );

        if (result.rows.length === 0) {
            throw createError("Match not found", 404);
        }

        const match = result.rows[0];

        if (match.status !== "live") {
            throw createError("Match is not live", 409);
        }

        if (isInningsComplete(match)) {

    throw createError(
        "This innings has already finished",
        409
    );
}

if (
    match.innings === 2 &&
    match.first_innings_score !== null &&
    match.runs > match.first_innings_score
) {

    throw createError(
        "The target has already been achieved",
        409
    );
}

        if (innings !== match.innings) {
            throw createError(
                "Predictions are only allowed for the current innings",
                409
            );
        }

        // API uses overs 1-20.
        // Database uses overs 0-19.
        const overNumber = over - 1;

        const currentOver = Math.floor(
            match.legal_balls / 6
        );

        if (overNumber < currentOver) {
            throw createError(
                "Prediction window has closed",
                409
            );
        }

        // Check all deliveries, including wides and no-balls.
        const started = await client.query(
            `SELECT 1
             FROM balls
             WHERE match_id = $1
               AND match_cycle = $2
               AND innings = $3
               AND over_number = $4
             LIMIT 1`,
            [
                matchId,
                match.match_cycle,
                innings,
                overNumber
            ]
        );

        if (started.rows.length > 0) {
            throw createError(
                "This over has already started",
                409
            );
        }

        const prediction = await client.query(
            `INSERT INTO predictions
                (user_id, match_id, match_cycle,
                 innings, over_number, bucket)
             VALUES ($1, $2, $3, $4, $5, $6)
             ON CONFLICT
                (user_id, match_id, match_cycle,
                 innings, over_number)
             DO NOTHING
             RETURNING *`,
            [
                userId,
                matchId,
                match.match_cycle,
                innings,
                overNumber,
                bucket
            ]
        );

        if (prediction.rows.length === 0) {
            throw createError(
                "You have already predicted this over",
                409
            );
        }

        await client.query("COMMIT");

        return {
            ...prediction.rows[0],
            over
        };

    } catch (error) {
        try {
            await client.query("ROLLBACK");
        } catch (rollbackError) {
            releaseError = rollbackError;
            console.error(
                "Prediction rollback failed:",
                rollbackError.message
            );
        }

        throw error;

    } finally {
        client.release(releaseError);
    }
}

// Settle predictions using actual stored deliveries.
async function settleOver(
    client,
    matchId,
    matchCycle,
    innings,
    overNumber
) {
    const result = await client.query(
        `SELECT COALESCE(SUM(runs + extras), 0)
                AS total_runs
         FROM balls
         WHERE match_id = $1
           AND match_cycle = $2
           AND innings = $3
           AND over_number = $4`,
        [matchId, matchCycle, innings, overNumber]
    );

    const totalRuns = Number(
        result.rows[0].total_runs
    );

    const actualBucket = getBucket(totalRuns);

    const updated = await client.query(
        `UPDATE predictions
         SET points = CASE
             WHEN bucket = $5 THEN 10
             WHEN bucket = '0-5'
                  AND $5 = '6-10' THEN 3
             WHEN bucket = '6-10'
                  AND $5 IN ('0-5', '11+') THEN 3
             WHEN bucket = '11+'
                  AND $5 = '6-10' THEN 3
             ELSE 0
         END,
         scored = TRUE
         WHERE match_id = $1
           AND match_cycle = $2
           AND innings = $3
           AND over_number = $4
           AND scored = FALSE
         RETURNING id, user_id, bucket, points`,
        [
            matchId,
            matchCycle,
            innings,
            overNumber,
            actualBucket
        ]
    );

    return {
        innings,
        over: overNumber + 1,
        totalRuns,
        actualBucket,
        settledCount: updated.rowCount
    };
}

// Generate leaderboard from settled predictions.
async function getLeaderboard(matchId) {
    const result = await pool.query(
        `SELECT
            u.id AS user_id,
            u.name,
            SUM(p.points)::INTEGER AS points,
            COUNT(p.id)::INTEGER AS predictions,
            COUNT(p.id) FILTER (
                WHERE p.points = 10
            )::INTEGER AS correct_predictions
         FROM predictions p
         JOIN users u ON u.id = p.user_id
         WHERE p.match_id = $1
           AND p.scored = TRUE
         GROUP BY u.id, u.name
         ORDER BY points DESC,
                  correct_predictions DESC,
                  u.id ASC
         LIMIT 100`,
        [matchId]
    );

    return result.rows.map((row, index) => ({
        rank: index + 1,
        ...row
    }));
}

module.exports = {
    getBucket,
    calculatePoints,
    submitPrediction,
    settleOver,
    getLeaderboard
};
