import { NavLink, Outlet, useNavigate } from "react-router";
import {
  LayoutDashboard,
  BookOpen,
  LogOut,
  UserRound,
  UserCheck,
  Users,
  ClipboardList,
} from "lucide-react";

import ThemeToggle from "../components/ui/ThemeToggle";
import { useAuth } from "../app/providers/AuthProvider";

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-background text-text-primary">

      {/* Sidebar */}
      <aside className="flex w-64 shrink-0 flex-col border-r border-border bg-surface">

        <div className="border-b border-border p-6">
          <h1 className="text-lg font-bold text-brand-700">
            ERP Knowledge Base
          </h1>
          <p className="mt-1 text-xs text-text-muted">
            Internal Documentation
          </p>
        </div>

        <nav className="flex-1 space-y-2 p-4">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-surface-secondary text-brand-700"
                  : "text-text-secondary hover:bg-surface-secondary"
              }`
            }
          >
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>

          <NavLink
            to="/cases"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-surface-secondary text-brand-700"
                  : "text-text-secondary hover:bg-surface-secondary"
              }`
            }
          >
            <BookOpen size={18} />
            Knowledge Base
          </NavLink>
          {user?.roles.includes("Manager") && (
  <NavLink
    to="/manager/registrations"
    className={({ isActive }) =>
      `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        isActive
          ? "bg-surface-secondary text-brand-700"
          : "text-text-secondary hover:bg-surface-secondary"
      }`
    }
  >
    <UserCheck size={18} />
    Registration Requests
  </NavLink>
)}
{user?.roles.includes("Manager") && (
  <NavLink
    to="/manager/users"
    className={({ isActive }) =>
      `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        isActive
          ? "bg-surface-secondary text-brand-700"
          : "text-text-secondary hover:bg-surface-secondary"
      }`
    }
  >
    <Users size={18} />
    Manage Employees
  </NavLink>
  
)}
{user?.roles.includes("Manager") && (
  <NavLink
    to="/manager/audit-logs"
    className={({ isActive }) =>
      `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        isActive
          ? "bg-surface-secondary text-brand-700"
          : "text-text-secondary hover:bg-surface-secondary"
      }`
    }
  >
    <ClipboardList size={18} />
    Audit Logs
  </NavLink>
)}
        </nav>

        {/* User Information */}
        <div className="border-t border-border p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-secondary text-brand-700">
              <UserRound size={18} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user?.fullName}
              </p>
              <p className="truncate text-xs text-text-muted">
                {user?.email}
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                {user?.roles.join(", ")}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-secondary hover:text-danger"
          >
            <LogOut size={18} />
            Sign out
          </button>

          <p className="mt-3 text-xs text-text-muted">
            Internal System
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">

        <header className="flex h-[73px] items-center justify-between border-b border-border bg-surface px-6">
          <h2 className="font-semibold">
            Workspace
          </h2>

          <ThemeToggle />
        </header>

        <main className="flex-1 p-6">
          <Outlet />
        </main>

      </div>
    </div>
  );
}
