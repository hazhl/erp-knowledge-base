
import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, RefreshCw, Users } from "lucide-react";

import { managerUserService } from "../services/managerUserService";
import type { ManagerEmployee } from "../types/manager.types";

export default function ManagerUsersPage() {
  const [employees, setEmployees] = useState<ManagerEmployee[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [processingId, setProcessingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Load employees from the API
  const loadEmployees = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await managerUserService.getEmployees();
      setEmployees(data);
    } catch {
      setError("Unable to load employees. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEmployees();
  }, [loadEmployees]);

  // Search and filter employees
  const filteredEmployees = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return employees.filter((employee) => {
      const matchesSearch =
        employee.fullName.toLowerCase().includes(normalizedSearch) ||
        employee.email.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "All" ||
        employee.accountStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [employees, searchTerm, statusFilter]);

  // Employee statistics
  const activeCount = employees.filter(
    (employee) => employee.accountStatus === "Active"
  ).length;

  const deactivatedCount = employees.filter(
    (employee) => employee.accountStatus === "Deactivated"
  ).length;

  // Deactivate or reactivate an employee
  const handleStatusChange = async (employee: ManagerEmployee) => {
    const isActive = employee.accountStatus === "Active";
    const action = isActive ? "deactivate" : "reactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${employee.fullName}'s account?`
    );

    if (!confirmed) return;

    setProcessingId(employee.id);
    setActionMessage(null);
    setActionError(null);

    try {
      const response = isActive
        ? await managerUserService.deactivateEmployee(employee.id)
        : await managerUserService.reactivateEmployee(employee.id);

      setActionMessage(response.message);

      await loadEmployees();
    } catch {
      setActionError(
        `Unable to ${action} this employee. Please try again.`
      );
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">
            Employee Management
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            View and manage employee accounts.
          </p>
        </div>

        <button
          onClick={() => void loadEmployees()}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-primary hover:bg-surface disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center gap-3">
            <Users className="text-brand-600" size={20} />
            <span className="text-sm text-text-secondary">
              Total Employees
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-text-primary">
            {employees.length}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-text-secondary">
            Active Employees
          </p>
          <p className="mt-3 text-2xl font-semibold text-text-primary">
            {activeCount}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-text-secondary">
            Deactivated Employees
          </p>
          <p className="mt-3 text-2xl font-semibold text-text-primary">
            {deactivatedCount}
          </p>
        </div>
      </div>

      {/* Search and filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by employee name or email..."
            className="w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-4 text-sm text-text-primary outline-none focus:border-brand-600"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-text-primary outline-none focus:border-brand-600"
        >
          <option value="All">All statuses</option>
          <option value="Active">Active</option>
          <option value="Deactivated">Deactivated</option>
        </select>
      </div>

      {/* Action feedback */}
      {(actionMessage || actionError) && (
        <div
          className={`rounded-lg border p-3 text-sm ${
            actionError
              ? "border-danger/30 bg-danger/10 text-danger"
              : "border-success/30 bg-success/10 text-success"
          }`}
        >
          {actionError || actionMessage}
        </div>
      )}

      {/* Employee list */}
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        {isLoading ? (
          <div className="p-10 text-center text-sm text-text-secondary">
            Loading employees...
          </div>
        ) : error ? (
          <div className="space-y-3 p-10 text-center">
            <p className="text-sm text-danger">{error}</p>

            <button
              onClick={() => void loadEmployees()}
              className="text-sm font-medium text-brand-600 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="mx-auto text-text-muted" size={28} />

            <p className="mt-3 text-sm font-medium text-text-primary">
              No employees found
            </p>

            <p className="mt-1 text-sm text-text-secondary">
              Try changing your search or filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-background">
                <tr>
                  <th className="px-5 py-3 font-medium text-text-secondary">
                    Employee
                  </th>

                  <th className="px-5 py-3 font-medium text-text-secondary">
                    Email
                  </th>

                  <th className="px-5 py-3 font-medium text-text-secondary">
                    Role
                  </th>

                  <th className="px-5 py-3 font-medium text-text-secondary">
                    Status
                  </th>

                  <th className="px-5 py-3 font-medium text-text-secondary">
                    Joined
                  </th>

                  <th className="px-5 py-3 font-medium text-text-secondary">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {filteredEmployees.map((employee) => (
                  <tr
                    key={employee.id}
                    className="hover:bg-background/60"
                  >
                    <td className="px-5 py-4 font-medium text-text-primary">
                      {employee.fullName}
                    </td>

                    <td className="px-5 py-4 text-text-secondary">
                      {employee.email}
                    </td>

                    <td className="px-5 py-4 text-text-secondary">
                      Employee
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          employee.accountStatus === "Active"
                            ? "bg-success/10 text-success"
                            : "bg-warning/10 text-warning"
                        }`}
                      >
                        {employee.accountStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-text-secondary">
                      {new Date(
                        employee.createdAtUtc
                      ).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => void handleStatusChange(employee)}
                        disabled={processingId === employee.id}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-50 ${
                          employee.accountStatus === "Active"
                            ? "bg-danger/10 text-danger hover:bg-danger/20"
                            : "bg-success/10 text-success hover:bg-success/20"
                        }`}
                      >
                        {processingId === employee.id
                          ? "Processing..."
                          : employee.accountStatus === "Active"
                            ? "Deactivate"
                            : "Reactivate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Results count */}
      <p className="text-sm text-text-muted">
        Showing {filteredEmployees.length} of {employees.length} employees
      </p>
    </div>
  );
}
