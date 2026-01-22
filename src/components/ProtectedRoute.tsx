import React from "react";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export const ProtectedLoginRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
    const token = localStorage.getItem("auth_token");

    if (token) {
        // User already logged in → redirect to dashboard
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
};

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
    const token = localStorage.getItem("auth_token");

    if (!token) {
        // User not logged in → redirect to login
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
