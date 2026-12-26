import axios from "axios";

const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";

export const WS_URL =
    import.meta.env.VITE_WS_URL ||
    "ws://localhost:5000/ws";

const api = axios.create({
    baseURL: API_URL,
    timeout: 30000,
    headers: {
        "Content-Type": "application/json"
    }
});

// Automatically attach the authentication token.
api.interceptors.request.use((config) => {

    const token = localStorage.getItem("krikbuzz_token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Centralized error handling.
export function getErrorMessage(error) {

    if (error.response?.data?.message) {
        return error.response.data.message;
    }

    if (error.code === "ECONNABORTED") {
        return "Request timed out. Please try again.";
    }

    if (!error.response) {
        return "Unable to connect to the server. Check your connection.";
    }

    return "Something went wrong. Please try again.";
}

// Health endpoint.
export const healthAPI = {

    check: () => api.get("/health")
};

// Authentication endpoints.
export const authAPI = {

    signup: (data) =>
        api.post("/auth/signup", data),

    login: (data) =>
        api.post("/auth/login", data),

    me: () =>
        api.get("/auth/me")
};

// Cricket match endpoints.
export const matchAPI = {

    getMatches: () =>
        api.get("/matches"),

    getBalls: (matchId, since = 0) =>
        api.get(`/matches/${matchId}/balls`, {
            params: { since }
        }),

    simulate: (matchId) =>
        api.post(`/matches/${matchId}/simulate`)
};

// Prediction endpoints.
export const predictionAPI = {

    submit: (matchId, data) =>
        api.post(
            `/matches/${matchId}/predictions`,
            data
        ),

    getLeaderboard: (matchId) =>
        api.get(`/matches/${matchId}/leaderboard`)
};

// Fan chat endpoints.
export const chatAPI = {

    getMessages: (matchId) =>
        api.get(`/matches/${matchId}/chat`),

    sendMessage: (matchId, text) =>
        api.post(`/matches/${matchId}/chat`, {
            text
        })
};

// AI assistant endpoint.
export const aiAPI = {

    ask: (matchId, question) =>
        api.post(`/matches/${matchId}/ask`, {
            question
        })
};

export default api;