const matchService = require("../services/matchService");

async function listMatches(req, res) {
    try {
        const matches = await matchService.getMatches();

        res.json({ matches });

    } catch (error) {
        res.status(500).json({
            message: "Unable to load matches"
        });
    }
}

async function ballHistory(req, res) {
    try {
        const since = Number(req.query.since ?? 0);

        if (
            !Number.isSafeInteger(since) ||
            since < 0 ||
            since > 2147483647
        ) {
            return res.status(400).json({
                message: "Invalid sequence number"
            });
        }

        const balls = await matchService.getBalls(
            req.params.id,
            since
        );

        res.json({ balls });

    } catch (error) {
        res.status(500).json({
            message: "Unable to load ball history"
        });
    }
}

async function simulate(req, res) {
    try {
        const ball = await matchService.simulateBall(
            req.params.id
        );

        res.json({ ball });

    } catch (error) {
        res.status(error.status || 500).json({
            message: error.status === 404
                ? "Match not found"
                : "Simulation failed"
        });
    }
}

module.exports = {
    listMatches,
    ballHistory,
    simulate
};