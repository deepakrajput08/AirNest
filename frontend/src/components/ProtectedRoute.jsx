import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useContext } from "react";
import { userDataContext } from "../context/userDataContext";
export default function ProtectedRoute() {
  const { userData, isUserLoading } = useContext(userDataContext);
  const location = useLocation();
  if (isUserLoading) return <div className="page-loading">Checking your account…</div>;
  return userData ? <Outlet /> : <Navigate to="/login" state={{ from: location }} replace />;
}
