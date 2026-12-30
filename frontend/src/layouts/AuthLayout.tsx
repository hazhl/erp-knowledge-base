
import { Outlet } from "react-router";
import ThemeToggle from "../components/ui/ThemeToggle";

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <span className="font-semibold text-brand-700">
          ERP Knowledge Base
        </span>

        <ThemeToggle />
      </header>

      <main className="flex min-h-[calc(100vh-73px)] items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
