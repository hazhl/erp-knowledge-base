
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  RefreshCw,
  Users,
  UserX,
  UserPlus,
  BookOpen,
} from "lucide-react";

import { useAuth } from "../../../app/providers/AuthProvider";
import { managerDashboardService } from "../services/managerDashboardService";

import type {
  ManagerDashboard,
} from "../types/managerDashboard.types";

const ManagerDashboardCharts = lazy(
  () => import("../components/ManagerDashboardCharts")
);

export default function ManagerDashboardPage() {
  const { user } = useAuth();

  const [dashboard, setDashboard] =
    useState<ManagerDashboard | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setError(null);
    setIsRefreshing(true);

    try {
      const data = await managerDashboardService.getDashboard();
      setDashboard(data);
    } catch {
      setError("Unable to load the manager dashboard.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  if (isLoading) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">
          Manager Dashboard
        </h1>
        <p className="text-text-secondary">
          Loading dashboard data...
        </p>
      </section>
    );
  }

  if (!dashboard) {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">
          Manager Dashboard
        </h1>

        <p className="text-danger">
          {error ?? "Dashboard data is unavailable."}
        </p>

        <button
          type="button"
          onClick={() => void loadDashboard()}
          disabled={isRefreshing}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
        >
          Try Again
        </button>
      </section>
    );
  }

  const summaryCards = [
    {
      title: "Active Employees",
      value: dashboard.summary.activeEmployees,
      description: "Currently active employee accounts",
      icon: Users,
      color: "text-emerald-600",
      background: "bg-emerald-500/10",
    },
    {
      title: "Deactivated Employees",
      value: dashboard.summary.deactivatedEmployees,
      description: "Employee accounts deactivated",
      icon: UserX,
      color: "text-red-600",
      background: "bg-red-500/10",
    },
    {
      title: "Pending Registrations",
      value: dashboard.summary.pendingRegistrations,
      description: "Awaiting manager approval",
      icon: UserPlus,
      color: "text-amber-600",
      background: "bg-amber-500/10",
    },
    {
      title: "Published Cases",
      value: dashboard.summary.publishedCases,
      description: "Available knowledge cases",
      icon: BookOpen,
      color: "text-brand-600",
      background: "bg-brand-500/10",
    },
  ];

  const editRequestStatusTotal =
    dashboard.editRequests.pending +
    dashboard.editRequests.approved +
    dashboard.editRequests.rejected;

  return (
    <section className="space-y-6">

      {/* Dashboard Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Welcome back, {user?.fullName || "Manager"}!
          </h1>

          <p className="mt-2 text-text-secondary">
            Here's what's happening across your ERP Knowledge Base.
          </p>

          <p className="mt-2 text-sm text-text-muted">
            {today}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadDashboard()}
          disabled={isRefreshing}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-text-primary shadow-sm transition-colors hover:bg-background disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw
            size={16}
            className={isRefreshing ? "animate-spin" : ""}
          />

          {isRefreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
        >
          {error} Showing the previously loaded data.
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="group rounded-xl border border-border bg-surface p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-text-secondary">
                    {card.title}
                  </p>

                  <p className="mt-3 text-3xl font-bold text-text-primary">
                    {card.value}
                  </p>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.background}`}
                >
                  <Icon size={21} className={card.color} />
                </div>
              </div>

              <p className="mt-3 text-xs text-text-muted">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Edit Request Statistics */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">
              Edit Requests
            </h2>

            <p className="mt-1 text-sm text-text-secondary">
              Overview of submitted edit requests.
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface px-4 py-2">
            <p className="text-xs text-text-secondary">
              Total Requests
            </p>

            <p className="text-xl font-bold text-text-primary">
              {dashboard.editRequests.total}
            </p>
          </div>
        </div>

        {/* Status Breakdown */}
        <div className="space-y-5 rounded-xl border border-border bg-surface p-5 shadow-sm">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-text-primary">
                Request Status
              </h3>

              <span className="text-xs text-text-secondary">
                {editRequestStatusTotal} processed or awaiting review
              </span>
            </div>

            {/* Segmented Status Bar */}
            <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-background">
              {editRequestStatusTotal > 0 && (
                <>
                  <div
                    className="bg-warning transition-all duration-500"
                    style={{
                      width: `${(dashboard.editRequests.pending / editRequestStatusTotal) * 100}%`,
                    }}
                  />

                  <div
                    className="bg-success transition-all duration-500"
                    style={{
                      width: `${(dashboard.editRequests.approved / editRequestStatusTotal) * 100}%`,
                    }}
                  />

                  <div
                    className="bg-danger transition-all duration-500"
                    style={{
                      width: `${(dashboard.editRequests.rejected / editRequestStatusTotal) * 100}%`,
                    }}
                  />
                </>
              )}
            </div>
          </div>

          {/* Status Cards */}
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                title: "Pending",
                value: dashboard.editRequests.pending,
                color: "text-warning",
                dot: "bg-warning",
              },
              {
                title: "Approved",
                value: dashboard.editRequests.approved,
                color: "text-success",
                dot: "bg-success",
              },
              {
                title: "Rejected",
                value: dashboard.editRequests.rejected,
                color: "text-danger",
                dot: "bg-danger",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-lg border border-border p-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${item.dot}`}
                  />

                  <p className="text-sm text-text-secondary">
                    {item.title}
                  </p>
                </div>

                <p className={`mt-3 text-2xl font-bold ${item.color}`}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {/* Outdated Requests */}
          <div className="flex items-center justify-between gap-4 rounded-lg border border-warning/30 bg-warning/10 p-4">
            <div>
              <p className="font-semibold text-text-primary">
                Outdated Pending Requests
              </p>

              <p className="mt-1 text-xs text-text-secondary">
                Pending requests that may need manager attention.
              </p>
            </div>

            <span className="text-2xl font-bold text-warning">
              {dashboard.editRequests.outdatedPending}
            </span>
          </div>
        </div>
      </div>

      {/* Dashboard Charts */}
      <Suspense
        fallback={
          <div className="rounded-xl border border-border bg-surface p-6">
            <p className="text-sm text-text-secondary">
              Loading dashboard charts...
            </p>
          </div>
        }
      >
        <ManagerDashboardCharts
          casesByModule={dashboard.casesByModule}
          publishedCases={dashboard.summary.publishedCases}
          dailyActivity={dashboard.dailyActivity}
        />
      </Suspense>

      {/* Last Updated */}
      <div className="border-t border-border pt-4">
        <p className="text-xs text-text-muted">
          Last updated:{" "}
          {new Date(dashboard.generatedAtUtc).toLocaleString()}
        </p>
      </div>

    </section>
  );
}
