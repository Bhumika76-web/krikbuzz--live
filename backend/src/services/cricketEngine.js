const TEAMS = {
    India: [
        "Rohit Sharma", "Shubman Gill",
        "Virat Kohli", "Suryakumar Yadav",
        "Rishabh Pant", "Hardik Pandya",
        "Ravindra Jadeja", "Axar Patel",
        "Kuldeep Yadav", "Jasprit Bumrah",
        "Arshdeep Singh"
    ],
    Australia: [
        "Travis Head", "Mitchell Marsh",
        "Glenn Maxwell", "Steve Smith",
        "Marcus Stoinis", "Tim David",
        "Matthew Wade", "Pat Cummins",
        "Mitchell Starc", "Adam Zampa",
        "Josh Hazlewood"
    ]
};

const OUTCOMES = [
    { runs: 0, weight: 25 },
    { runs: 1, weight: 30 },
    { runs: 2, weight: 12 },
    { runs: 3, weight: 3 },
    { runs: 4, weight: 14 },
    { runs: 6, weight: 6 },
    { runs: 0, wicket: true, weight: 5 },
    { runs: 0, extras: 1, extraType: "wide", weight: 3 },
    { runs: 0, extras: 1, extraType: "no-ball", weight: 2 }
];

function generateDelivery(random = Math.random) {
    let value = random() * 100;

    for (const outcome of OUTCOMES) {
        value -= outcome.weight;

        if (value < 0) {
            return {
                runs: outcome.runs,
                extras: outcome.extras || 0,
                extraType: outcome.extraType || null,
                isWicket: Boolean(outcome.wicket),
                isLegal: !outcome.extraType
            };
        }
    }

    return {
        runs: 0,
        extras: 0,
        extraType: null,
        isWicket: false,
        isLegal: true
    };
}

function formatOvers(legalBalls) {
    return `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
}

function calculateRunRate(runs, legalBalls) {
    if (legalBalls === 0) return 0;

    return Number(
        ((runs * 6) / legalBalls).toFixed(2)
    );
}

function applyDelivery(state, delivery) {
    return {
        runs: state.runs + delivery.runs + delivery.extras,

        wickets: state.wickets +
            (delivery.isWicket ? 1 : 0),

        legal_balls: state.legal_balls +
            (delivery.isLegal ? 1 : 0)
    };
}

function isInningsComplete(state) {
    return state.wickets >= 10 ||
           state.legal_balls >= 120;
}

function getCommentary(ball) {
    if (ball.isWicket) {
        return `WICKET! ${ball.batsman} is dismissed by ${ball.bowler}.`;
    }

    if (ball.extraType === "wide") {
        return `Wide ball from ${ball.bowler}.`;
    }

    if (ball.extraType === "no-ball") {
        return `No-ball from ${ball.bowler}.`;
    }

    if (ball.runs === 6) {
        return `SIX! ${ball.batsman} adds six runs.`;
    }

    if (ball.runs === 4) {
        return `FOUR! ${ball.batsman} adds a boundary.`;
    }

    if (ball.runs === 0) {
        return `Dot ball from ${ball.bowler}.`;
    }

    return `${ball.batsman} scores ${ball.runs} run(s).`;
}

module.exports = {
    TEAMS,
    generateDelivery,
    formatOvers,
    calculateRunRate,
    applyDelivery,
    isInningsComplete,
    getCommentary
};