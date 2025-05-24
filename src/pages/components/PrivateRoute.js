// src/components/PrivateRoute.js
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.js";


export default function PrivateRoute({ children }) {
  const { jwt } = useAuth();

  if (!jwt) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
