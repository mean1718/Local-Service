import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Only logged-in users can open the wrapped page; role-restricted pages
// also require one of the configured roles.
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname, message: "Please log in to continue." }} />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/profile" replace state={{ message: "Only service providers can post services." }} />;
  }
  return children;
}