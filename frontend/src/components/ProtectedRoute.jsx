import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, role }) {

    const token = localStorage.getItem("token");
    const { user, isLoadingAuth } = useAuth();

    if (isLoadingAuth) return null;

    if (!token) {
        return <Navigate to="/login" />;
    }
    if (!user) {
        return <p>Loading...</p>;
    }
    if (role && role !== user.role) {
        return <Navigate to="/unauthorized" />;
    }

    return children;
}