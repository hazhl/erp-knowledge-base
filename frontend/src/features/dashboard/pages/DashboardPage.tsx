
import { lazy, Suspense } from "react";
import { useAuth } from "../../../app/providers/AuthProvider";

const ManagerDashboardPage = lazy(
  () => import("../../manager/pages/ManagerDashboardPage")
);

export default function DashboardPage() {
  const { user } = useAuth();

  const isManager = user?.roles.includes("Manager") ?? false;

  if (isManager) {
    return (
      <Suspense
        fallback={
          <section className="space-y-4">
            <h1 className="text-2xl font-bold">
              Manager Dashboard
            </h1>

            <p className="text-text-secondary">
              Loading manager dashboard...
            </p>
          </section>
        }
      >
        <ManagerDashboardPage />
      </Suspense>
    );
  }

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">
          Dashboard
        </h1>

        <p className="mt-2 text-text-secondary">
          Welcome to the ERP Knowledge Base.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Knowledge Cases",
            description: "Browse documented ERP cases.",
          },
          {
            title: "Modules",
            description: "Explore available ERP modules.",
          },
          {
            title: "Notifications",
            description: "Stay updated with recent activity.",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-border bg-surface p-5 shadow-sm"
          >
            <h2 className="font-semibold">{item.title}</h2>

            <p className="mt-2 text-sm text-text-secondary">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
