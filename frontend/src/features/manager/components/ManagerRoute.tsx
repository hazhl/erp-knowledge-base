import { Navigate, Outlet } from "react-router";
import { useAuth } from "../../../app/providers/AuthProvider";

export default function ManagerRoute() {
  const { user } = useAuth();

  const isManager = user?.roles.includes("Manager") ?? false;

  if (!isManager) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}