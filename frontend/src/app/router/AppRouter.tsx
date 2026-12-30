
import {
  HashRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router";

import AuthLayout from "../../layouts/AuthLayout";
import DashboardLayout from "../../layouts/DashboardLayout";
import KnowledgeCasesPage from "../../features/cases/pages/KnowledgeCasesPage";
import CaseDetailsPage from "../../features/cases/pages/CaseDetailsPage";
import ManagerUsersPage from "../../features/manager/pages/ManagerUsersPage";
import ManagerRegistrationsPage from "../../features/manager/pages/ManagerRegistrationsPage";
import ManagerAuditLogsPage from "../../features/manager/pages/ManagerAuditLogsPage";

import ProtectedRoute from "./ProtectedRoute";
import ManagerRoute from "../../features/manager/components/ManagerRoute";

import LoginPage from "../../features/auth/pages/LoginPage";
import RegisterPage from "../../features/auth/pages/RegisterPage";
import DashboardPage from "../../features/dashboard/pages/DashboardPage";

function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <h1 className="text-6xl font-bold text-brand-600">404</h1>

      <p className="mt-4 text-lg font-semibold">
        Page not found
      </p>

      <p className="mt-2 text-sm text-text-secondary">
        The page you're looking for doesn't exist.
      </p>

      <Link
        to="/login"
        className="mt-6 rounded-lg bg-brand-600 px-5 py-2 text-sm font-medium text-white hover:bg-brand-700"
      >
        Return to login
      </Link>
    </div>
  );
}

export default function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        {/* Authentication Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Protected Application Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/cases" element={<KnowledgeCasesPage />} />
            <Route path="/cases/:id" element={<CaseDetailsPage />} />
          </Route>

          {/* Manager-Only Routes */}
          <Route element={<ManagerRoute />}>
            <Route element={<DashboardLayout />}>
              <Route
                path="/manager/registrations"
                element={<ManagerRegistrationsPage />}
              />

              <Route
                path="/manager/users"
                element={<ManagerUsersPage />}
              />

              <Route
                path="/manager/audit-logs"
                element={<ManagerAuditLogsPage />}
              />
            </Route>
          </Route>
        </Route>

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Not Found */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </HashRouter>
  );
}
