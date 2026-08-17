import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// wrap any page that needs login. Pass adminOnly to also require role === 'admin'
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}
