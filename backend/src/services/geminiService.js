const { GoogleGenAI } = require("@google/genai");

require("dotenv").config();

let ai;

function getClient() {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("Gemini API key is missing");
    }

    if (!ai) {
        ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });
    }

    return ai;
}

async function generateText(prompt) {
    const client = getClient();

    const response = await client.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
        contents: prompt,
        config: {
            temperature: 0.1,
            maxOutputTokens: 1024
        }
    });

    if (!response.text) {
        throw new Error("Empty Gemini response");
    }

    return response.text.trim();
}

module.exports = {
    generateText
};