const pool = require("../db");

const { generateText } = require("./geminiService");

const { matchEvents } = require("./matchService");

const BATCH_SIZE = 10;

const BATCH_INTERVAL = 15000;

const MAX_RETRY_DELAY = 300000;

let consecutiveFailures = 0;

let retryAfter = 0;

let processing = false;
let timer = null;

function buildFacts(ball) {

    return {
        seq: ball.seq,
        batsman: ball.batsman,
        bowler: ball.bowler,
        runs: ball.runs,
        extras: ball.extras,
        extraType: ball.extra_type,
        isWicket: ball.is_wicket,
        isLegal: ball.is_legal,
        score: ball.score_after,
        wickets: ball.wickets_after,
        overs: ball.overs
    };
}

function getOutcome(ball) {

    if (ball.is_wicket) {
        return "WICKET";
    }

    if (ball.extras > 0) {
        return "EXTRA";
    }

    if (ball.runs === 6) {
        return "SIX";
    }

    if (ball.runs === 4) {
        return "FOUR";
    }

    if (ball.runs === 0) {
        return "DOT";
    }

    return "RUNS";
}

const STYLES = {
    WICKET: [
        "A breakthrough!",
        "A big moment!",
        "The bowling side strikes!"
    ],

    EXTRA: [
        "An extra delivery!",
        "Extra runs for the batting side."
    ],

    SIX: [
        "Maximum!",
        "Six runs!",
        "A huge scoring moment!"
    ],

    FOUR: [
        "Boundary!",
        "Four runs!",
        "A valuable boundary!"
    ],

    DOT: [
        "No runs from that delivery.",
        "A dot ball.",
        "The score remains unchanged."
    ],

    RUNS: [
        "The scoreboard moves.",
        "Runs added to the total.",
        "The batting side adds to its score."
    ]
};

function renderCommentary(ball, style) {

    const outcome = getOutcome(ball);

    const choices = STYLES[outcome];

    if (!Number.isInteger(style) ||
        style < 0 ||
        style >= choices.length) {

        throw new Error("Invalid commentary style");
    }

    let detail;

    if (ball.is_wicket) {

        detail = `${ball.bowler} dismisses ${ball.batsman}.`;

    } else if (ball.extras > 0) {

        detail = `${ball.bowler} to ${ball.batsman}: ` +
            `${ball.extras} extra(s) (${ball.extra_type}), ` +
            `${ball.runs} batting run(s).`;

    } else {

        detail = `${ball.bowler} to ${ball.batsman}: ` +
            `${ball.runs} run(s).`;
    }

    return `${choices[style]} ${detail} ` +
        `Score: ${ball.score_after}/${ball.wickets_after}.`;
}

async function generateBatch(batch) {

    const facts = batch.map(ball => ({
        ...buildFacts(ball),
        outcome: getOutcome(ball),
        allowedStyles: STYLES[getOutcome(ball)]
    }));

    const prompt = `
You are a live cricket commentary editor.

For each delivery, select the most suitable
commentary style from its allowedStyles array.

Use only the supplied cricket facts.

Return ONLY a JSON array in this format:

[
    {"seq": 1, "style": 0}
]

The style is the zero-based index of the chosen phrase.

Return one item for every supplied delivery.

Never invent events, player names, shot directions,
dismissal types, scores or other statistics.

Deliveries:

${JSON.stringify(facts)}
`;

    const response = await generateText(prompt);

    const cleaned = response
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "");

    const result = JSON.parse(cleaned);

    if (!Array.isArray(result)) {
        throw new Error("Invalid commentary response");
    }

    return result;
}

async function processQueue() {

    if (processing || Date.now() < retryAfter) {
        return;
    }

    processing = true;

    try {

        const pending = await pool.query(`
            SELECT *
            FROM balls
            WHERE ai_commentary_status = 'pending'
            ORDER BY created_at ASC, id ASC
            LIMIT $1
        `, [BATCH_SIZE]);

        if (pending.rows.length === 0) {

            consecutiveFailures = 0;
            return;
        }

        const batch = pending.rows.map(ball => ({
            ...ball,
            matchId: ball.match_id,
            overs:
                Math.floor(ball.legal_balls_after / 6) +
                "." +
                (ball.legal_balls_after % 6)
        }));

        const generated = await generateBatch(batch);

        for (const ball of batch) {

            const item = generated.find(
                entry => entry &&
                    entry.seq === ball.seq
            );

            let commentary;

            try {

                commentary = renderCommentary(
                    ball,
                    item?.style
                );

            } catch {

                await pool.query(`
                    UPDATE balls
                    SET ai_commentary_status = 'fallback'
                    WHERE match_id = $1
                      AND seq = $2
                      AND ai_commentary_status = 'pending'
                `, [ball.matchId, ball.seq]);

                continue;
            }

            const result = await pool.query(`
                UPDATE balls
                SET ai_commentary = $3,
                    ai_commentary_status = 'generated'
                WHERE match_id = $1
                  AND seq = $2
                  AND ai_commentary_status = 'pending'
                RETURNING seq
            `, [
                ball.matchId,
                ball.seq,
                commentary
            ]);

            if (result.rowCount === 0) {
                continue;
            }

            matchEvents.emit("commentary", {
                type: "commentary",
                matchId: ball.matchId,
                seq: ball.seq,
                commentary,
                source: "ai-assisted"
            });

            console.log(
                `[AI COMMENTARY] Seq ${ball.seq}: ${commentary}`
            );
        }

        consecutiveFailures = 0;
        retryAfter = 0;

    } catch (error) {

        consecutiveFailures++;

        const delay = Math.min(
            BATCH_INTERVAL *
                2 ** Math.min(consecutiveFailures, 5),
            MAX_RETRY_DELAY
        );

        retryAfter = Date.now() + delay;

        console.error(
            "[AI COMMENTARY] Batch failed:",
            error.status || error.message,
            `Retrying after ${delay / 1000}s`
        );

    } finally {

        processing = false;
    }
}


function startCommentaryWorker() {

    if (timer) {
        return;
    }

    timer = setInterval(() => {

        void processQueue();

    }, BATCH_INTERVAL);

    timer.unref();

    void processQueue();

    console.log("Persistent AI commentary worker started");
}

function stopCommentaryWorker() {

    if (timer) {

        clearInterval(timer);

        timer = null;
    }
}

module.exports = {
    startCommentaryWorker,
    stopCommentaryWorker,
    renderCommentary,
    getOutcome
};