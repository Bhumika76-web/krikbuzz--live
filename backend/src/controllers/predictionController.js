
const {
    submitPrediction,
    getLeaderboard
} = require("../services/predictionService");

async function createPrediction(req, res) {
    try {
        if (req.user.role !== "fan") {
            return res.status(403).json({
                message: "Only fans can submit predictions"
            });
        }

        const { innings, over, bucket } = req.body;

        const prediction = await submitPrediction(
            req.user.id,
            req.params.id,
            innings,
            over,
            bucket
        );

        return res.status(201).json({
            message: "Prediction submitted successfully",
            prediction
        });

    } catch (error) {
        if (!error.status) {
            console.error("Prediction error:", error.message);
        }

        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "Unable to submit prediction"
        });
    }
}

async function leaderboard(req, res) {
    try {
        const rankings = await getLeaderboard(
            req.params.id
        );

        return res.status(200).json({
            leaderboard: rankings
        });

    } catch (error) {
        console.error("Leaderboard error:", error.message);

        return res.status(500).json({
            message: "Unable to fetch leaderboard"
        });
    }
}

module.exports = {
    createPrediction,
    leaderboard
};
