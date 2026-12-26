import { Navigate } from "react-router-dom";

import AuthLayout from "../components/layout/AuthLayout";

import AuthForm from "../components/common/AuthForm";

import useAuth from "../hooks/useAuth";

export default function Signup() {

    const { isAuthenticated, loading } = useAuth();

    if (loading) {

        return (
            <div className="min-h-screen grid place-items-center text-muted">
                Restoring session...
            </div>
        );
    }

    if (isAuthenticated) {

        return <Navigate to="/" replace />;
    }

    return (

        <AuthLayout>

            <AuthForm mode="signup" />

        </AuthLayout>
    );
}