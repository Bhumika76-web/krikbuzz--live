const {
    sendMessage,
    getMessages
} = require("../services/chatService");

async function createMessage(req, res) {
    try {

        const { text } = req.body || {};

        const message = await sendMessage(
            req.user,
            req.params.id,
            text
        );

        return res.status(201).json({
            message
        });

    } catch (error) {

        if (!error.status) {
            console.error("Chat error:", error.message);
        }

        return res.status(error.status || 500).json({
            message: error.status
                ? error.message
                : "Unable to send message"
        });
    }
}

async function chatHistory(req, res) {
    try {

        const messages = await getMessages(
            req.params.id
        );

        return res.status(200).json({
            messages
        });

    } catch (error) {

        console.error(
            "Chat history error:",
            error.message
        );

        return res.status(500).json({
            message: "Unable to retrieve chat history"
        });
    }
}

module.exports = {
    createMessage,
    chatHistory
};