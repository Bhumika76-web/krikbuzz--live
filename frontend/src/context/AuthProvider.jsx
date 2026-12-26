import { useEffect, useState } from "react";
import AuthContext from "./AuthContext";
import { authAPI } from "../services/api";

export default function AuthProvider({ children }) {

    const [user, setUser] = useState(null);

    const [loading, setLoading] = useState(true);

    const [sessionError, setSessionError] = useState("");

    useEffect(() => {

        let active = true;

        async function restoreSession() {

            const token = localStorage.getItem("krikbuzz_token");

            if (!token) {
                if (active) setLoading(false);
                return;
            }

            try {

                const response = await authAPI.me();

                if (active) {
                    setUser(response.data.user);
                }

            } catch (error) {

                if (!active) return;

                if (error.response?.status === 401) {

                    localStorage.removeItem("krikbuzz_token");
                    setUser(null);

                } else {

                    setSessionError(
                        "Unable to restore your session. Please sign in again."
                    );
                }

            } finally {

                if (active) setLoading(false);
            }
        }

        restoreSession();

        return () => {
            active = false;
        };

    }, []);

    function saveSession(data) {

        localStorage.setItem(
            "krikbuzz_token",
            data.token
        );

        setUser(data.user);
        setSessionError("");

        return data.user;
    }

    async function login(credentials) {

        const response = await authAPI.login(credentials);

        return saveSession(response.data);
    }

    async function signup(details) {

        const response = await authAPI.signup(details);

        return saveSession(response.data);
    }

    function logout() {

        localStorage.removeItem("krikbuzz_token");

        setUser(null);
        setSessionError("");
    }

    return (

        <AuthContext.Provider
            value={{
                user,
                loading,
                sessionError,
                login,
                signup,
                logout,
                isAuthenticated: Boolean(user),
                isAdmin: user?.role === "admin"
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}