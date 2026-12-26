const {
    settleOver,
    getLeaderboard
} = require("./predictionService");

const pool = require("../db");
const { EventEmitter } = require("events");

const {
    TEAMS,
    generateDelivery,
    formatOvers,
    calculateRunRate,
    applyDelivery,
    isInningsComplete,
    getCommentary
} = require("./cricketEngine");

const matchEvents = new EventEmitter();
const simulationQueues = new Map();

const BOWLING_LINEUPS = {

    India: [
        "Jasprit Bumrah",
        "Arshdeep Singh",
        "Hardik Pandya",
        "Kuldeep Yadav",
        "Ravindra Jadeja"
    ],

    Australia: [
        "Mitchell Starc",
        "Josh Hazlewood",
        "Pat Cummins",
        "Adam Zampa",
        "Marcus Stoinis"
    ]
};

function serializeMatch(match) {
    return {
        ...match,
        overs: formatOvers(match.legal_balls),
        runRate: calculateRunRate(
            match.runs,
            match.legal_balls
        ),
        target:
            match.innings === 2
                ? match.first_innings_score + 1
                : null,
        battingTeam:
            match.innings === 1
                ? match.team_a
                : match.team_b
    };
}

function serializeBall(ball) {
    return {
        ...ball,
        type: "ball",
        matchId: ball.match_id,
        over: ball.over_number,
        ball: ball.ball_number,
        isWicket: ball.is_wicket,
        isLegal: ball.is_legal,
        score: ball.score_after,
        wickets: ball.wickets_after,
        overs: formatOvers(ball.legal_balls_after),
        runRate: calculateRunRate(
            ball.score_after,
            ball.legal_balls_after
        )
    };
}

async function getMatches() {
    const result = await pool.query(
        "SELECT * FROM matches ORDER BY id"
    );

    return result.rows.map(serializeMatch);
}

async function getBalls(matchId, since = 0) {
    const result = await pool.query(
        `SELECT * FROM balls
         WHERE match_id = $1 AND seq > $2
         ORDER BY seq ASC`,
        [matchId, since]
    );

    return result.rows.map(serializeBall);
}

async function simulateBallTransaction(matchId) {
    const client = await pool.connect();
    let event;
    let releaseError;
    let settlement = null;

    try {
        await client.query("BEGIN");

        const result = await client.query(
            `SELECT * FROM matches
             WHERE id = $1 FOR UPDATE`,
            [matchId]
        );

        if (!result.rows.length) {
            throw Object.assign(
                new Error("Match not found"),
                { status: 404 }
            );
        }

        const match = result.rows[0];

        // Start a new match cycle.
        if (match.status === "completed") {
            match.match_cycle++;
            match.innings = 1;
            match.runs = 0;
            match.wickets = 0;
            match.legal_balls = 0;
            match.first_innings_score = null;
            match.striker_index = 0;
            match.non_striker_index = 1;
            match.next_batter_index = 2;
            match.status = "live";
            match.result = null;
        }

        // Begin the second innings.
        if (
            match.innings === 1 &&
            isInningsComplete(match)
        ) {
            match.first_innings_score = match.runs;
            match.innings = 2;
            match.runs = 0;
            match.wickets = 0;
            match.legal_balls = 0;
            match.striker_index = 0;
            match.non_striker_index = 1;
            match.next_batter_index = 2;
        }

        const battingTeam =
            match.innings === 1
                ? match.team_a
                : match.team_b;

        const bowlingTeam =
            match.innings === 1
                ? match.team_b
                : match.team_a;

        const battingPlayers = TEAMS[battingTeam];
        const bowlingPlayers =
    BOWLING_LINEUPS[bowlingTeam] ||
    TEAMS[bowlingTeam].slice(-5);

        const delivery = generateDelivery();

        const over = Math.floor(match.legal_balls / 6);
        const ballNumber = match.legal_balls % 6 + 1;

        const batsman =
            battingPlayers[match.striker_index];

        const bowler =
    bowlingPlayers[over % bowlingPlayers.length];

        const seq = match.current_seq + 1;

        const updated = applyDelivery(match, delivery);

        const commentary = getCommentary({
            ...delivery,
            batsman,
            bowler
        });

        const inserted = await client.query(
            `INSERT INTO balls (
                match_id, seq, match_cycle,
                innings, over_number, ball_number,
                batsman, bowler, runs, extras,
                extra_type, is_wicket, is_legal,
                commentary, score_after,
                wickets_after, legal_balls_after
             )
             VALUES (
                $1,$2,$3,$4,$5,$6,$7,$8,$9,
                $10,$11,$12,$13,$14,$15,$16,$17
             )
             RETURNING *`,
            [
                matchId,
                seq,
                match.match_cycle,
                match.innings,
                over,
                ballNumber,
                batsman,
                bowler,
                delivery.runs,
                delivery.extras,
                delivery.extraType,
                delivery.isWicket,
                delivery.isLegal,
                commentary,
                updated.runs,
                updated.wickets,
                updated.legal_balls
            ]
        );

        // Rotate the batting strike.
        if (delivery.isWicket) {
            if (match.next_batter_index < 11) {
                match.striker_index =
                    match.next_batter_index++;
            }
        } else if (delivery.runs % 2 === 1) {
            [
                match.striker_index,
                match.non_striker_index
            ] = [
                match.non_striker_index,
                match.striker_index
            ];
        }

        // Swap strike at the end of an over.
        if (
            delivery.isLegal &&
            updated.legal_balls % 6 === 0
        ) {
            [
                match.striker_index,
                match.non_striker_index
            ] = [
                match.non_striker_index,
                match.striker_index
            ];
        }

        // Check the second innings result.
        if (match.innings === 2) {
            if (
                updated.runs >
                match.first_innings_score
            ) {
                match.status = "completed";
                match.result =
                    `${battingTeam} won by ` +
                    `${10 - updated.wickets} wickets`;

            } else if (isInningsComplete(updated)) {
                match.status = "completed";

                const difference =
                    match.first_innings_score -
                    updated.runs;

                match.result = difference === 0
                    ? "Match tied"
                    : `${bowlingTeam} won by ${difference} runs`;
            }
        }

        const savedMatch = await client.query(
            `UPDATE matches SET
                match_cycle = $2,
                innings = $3,
                runs = $4,
                wickets = $5,
                legal_balls = $6,
                current_seq = $7,
                first_innings_score = $8,
                striker_index = $9,
                non_striker_index = $10,
                next_batter_index = $11,
                status = $12,
                result = $13
             WHERE id = $1
             RETURNING *`,
            [
                matchId,
                match.match_cycle,
                match.innings,
                updated.runs,
                updated.wickets,
                updated.legal_balls,
                seq,
                match.first_innings_score,
                match.striker_index,
                match.non_striker_index,
                match.next_batter_index,
                match.status,
                match.result
            ]
        );

        // Check whether the current over has finished.
const overCompleted =
    delivery.isLegal &&
    updated.legal_balls % 6 === 0;

// An innings can also end before six legal balls.
const inningsEnded =
    isInningsComplete(updated) ||
    (
        match.innings === 2 &&
        updated.runs > match.first_innings_score
    );

if (overCompleted || inningsEnded) {
    settlement = await settleOver(
        client,
        matchId,
        match.match_cycle,
        match.innings,
        over
    );
}

// Remove unplayed future-over predictions
// when an innings finishes early.
if (inningsEnded) {
    await client.query(
        `DELETE FROM predictions
         WHERE match_id = $1
           AND match_cycle = $2
           AND innings = $3
           AND over_number > $4
           AND scored = FALSE`,
        [
            matchId,
            match.match_cycle,
            match.innings,
            over
        ]
    );
}

        await client.query("COMMIT");

        event = {
            ...serializeBall(inserted.rows[0]),
            match: serializeMatch(savedMatch.rows[0])
        };

        } catch (error) {
        releaseError = error;

        try {
            await client.query("ROLLBACK");
        } catch (rollbackError) {
            console.error(
                "[DATABASE] Rollback failed:",
                rollbackError.code || rollbackError.message
            );
        }

        throw error;

    } finally {
        client.release(releaseError);
    }

    matchEvents.emit("ball", event);

// Fetch and broadcast updated rankings asynchronously.
if (settlement && settlement.settledCount > 0) {
    getLeaderboard(matchId)
        .then((leaderboard) => {
            matchEvents.emit("leaderboard", {
                type: "leaderboard",
                matchId,
                settlement,
                leaderboard
            });

            console.log(
                `[PREDICTIONS] Over ${settlement.over} | ` +
                `${settlement.totalRuns} runs | ` +
                `${settlement.settledCount} predictions settled`
            );
        })
        .catch((error) => {
            console.error(
                "Leaderboard broadcast error:",
                error.message
            );
        });
}

return event;
}

function simulateBall(matchId) {

    const previous =
        simulationQueues.get(matchId) ||
        Promise.resolve();

    const current = previous
        .catch(() => {})
        .then(() => simulateBallTransaction(matchId));

    simulationQueues.set(matchId, current);

    function cleanup() {

        if (simulationQueues.get(matchId) === current) {

            simulationQueues.delete(matchId);
        }
    }

    current.then(cleanup, cleanup);

    return current;
}

module.exports = {
    getMatches,
    getBalls,
    simulateBall,
    matchEvents
};