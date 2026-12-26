const { askQuestion } = require("../services/askService");

async function askAI(req, res) {

    try {

        const { question } = req.body || {};

        const answer = await askQuestion(
            req.params.id,
            question
        );

        return res.status(200).json({
            answer
        });

    } catch (error) {

        if (!error.status) {
            console.error(
                "Ask AI error:",
                error.message
            );
        }

        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "Unable to answer question"
        });
    }
}

module.exports = { askAI };