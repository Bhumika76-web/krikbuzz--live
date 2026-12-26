import { Navigate } from "react-router-dom";

import useAuth from "../../hooks/useAuth";

export default function ProtectedRoute({
    children,
    adminOnly = false
}) {

    const {
        loading,
        isAuthenticated,
        isAdmin
    } = useAuth();

    if (loading) {

        return (

            <div className="min-h-screen grid place-items-center text-muted">

                Verifying your session...

            </div>
        );
    }

    if (!isAuthenticated) {

        return <Navigate to="/login" replace />;
    }

    if (adminOnly && !isAdmin) {

        return <Navigate to="/" replace />;
    }

    return children;
}