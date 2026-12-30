
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Activity,
  ArrowDown,
  ArrowUp,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileSearch,
  Filter,
  RefreshCw,
  Search,
  ShieldCheck,
  User,
  X,
} from "lucide-react";

import { managerAuditLogsService } from "../services/managerAuditLogsService";

import type {
  AuditLogDetails,
  AuditLogListItem,
  AuditLogQuery,
  PaginatedAuditLogsResponse,
} from "../types/managerAuditLogs.types";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

function formatDate(date: string) {
  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(date: string) {
  return new Date(date).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// The API uses an exclusive ToUtc boundary.
// Add one day so the selected end date is included.
function getNextUtcDayStart(date: string) {
  if (!date) return undefined;

  const nextDay = new Date(`${date}T00:00:00.000Z`);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);

  return nextDay.toISOString();
}

function getStartOfUtcDay(date: string) {
  if (!date) return undefined;

  return new Date(`${date}T00:00:00.000Z`).toISOString();
}

function getActionLabel(action: string) {
  return action
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1 $2");
}

function getInitials(name: string | null) {
  if (!name) return "SY";

  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getOutcomeStyle(outcome: string) {
  switch (outcome.toLowerCase()) {
    case "success":
      return "bg-success/10 text-success";

    case "failure":
    case "failed":
      return "bg-danger/10 text-danger";

    default:
      return "bg-warning/10 text-warning";
  }
}

function getActionIcon(action: string) {
  if (action.toLowerCase().includes("registration")) {
    return ShieldCheck;
  }

  if (action.toLowerCase().includes("login")) {
    return User;
  }

  return Activity;
}

export default function ManagerAuditLogsPage() {
  const [auditLogs, setAuditLogs] =
    useState<PaginatedAuditLogsResponse | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search and filters
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [actionFilter, setActionFilter] = useState("");
  const [targetTypeFilter, setTargetTypeFilter] = useState("");
  const [outcomeFilter, setOutcomeFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [sortBy, setSortBy] =
    useState<"newest" | "oldest">("newest");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Details dialog
  const [selectedLog, setSelectedLog] =
    useState<AuditLogDetails | null>(null);

  const [isDetailsLoading, setIsDetailsLoading] =
    useState(false);

  const [detailsError, setDetailsError] =
    useState<string | null>(null);

  // Debounce general search
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [searchTerm]);

  // Load audit records
  const loadAuditLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const query: AuditLogQuery = {
      page,
      pageSize,
      sortBy,
    };

    if (debouncedSearch) {
      query.search = debouncedSearch;
    }

    if (actionFilter.trim()) {
      query.action = actionFilter.trim();
    }

    if (targetTypeFilter.trim()) {
      query.targetType = targetTypeFilter.trim();
    }

    if (outcomeFilter) {
      query.outcome = outcomeFilter;
    }

    if (fromDate) {
      query.fromUtc = getStartOfUtcDay(fromDate);
    }

    if (toDate) {
      query.toUtc = getNextUtcDayStart(toDate);
    }

    try {
      const response =
        await managerAuditLogsService.getAuditLogs(query);

      setAuditLogs(response);
    } catch {
      setError(
        "Unable to load audit logs. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    page,
    pageSize,
    sortBy,
    debouncedSearch,
    actionFilter,
    targetTypeFilter,
    outcomeFilter,
    fromDate,
    toDate,
  ]);

  useEffect(() => {
    void loadAuditLogs();
  }, [loadAuditLogs]);

  // Reset pagination when filters change
  const resetFilters = () => {
    setSearchTerm("");
    setDebouncedSearch("");
    setActionFilter("");
    setTargetTypeFilter("");
    setOutcomeFilter("");
    setFromDate("");
    setToDate("");
    setPage(1);
  };

  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    actionFilter !== "" ||
    targetTypeFilter !== "" ||
    outcomeFilter !== "" ||
    fromDate !== "" ||
    toDate !== "";

  // Open complete audit event details
  const handleOpenDetails = async (
    log: AuditLogListItem
  ) => {
    setIsDetailsLoading(true);
    setDetailsError(null);
    setSelectedLog(null);

    try {
      const details =
        await managerAuditLogsService.getAuditLogDetails(
          log.auditLogId
        );

      setSelectedLog(details);
    } catch {
      setDetailsError(
        "Unable to load audit event details."
      );
    } finally {
      setIsDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedLog(null);
    setDetailsError(null);
    setIsDetailsLoading(false);
  };

  const totalCount = auditLogs?.totalCount ?? 0;
  const totalPages = auditLogs?.totalPages ?? 0;
  const currentItems = auditLogs?.items ?? [];

  const firstRecord =
    totalCount === 0 ? 0 : (page - 1) * pageSize + 1;

  const lastRecord = Math.min(
    page * pageSize,
    totalCount
  );

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-brand-600/10 p-2">
              <ShieldCheck
                size={22}
                className="text-brand-600"
              />
            </div>

            <h1 className="text-2xl font-semibold text-text-primary">
              Audit Logs
            </h1>
          </div>

          <p className="mt-2 text-sm text-text-secondary">
            Monitor and investigate system activity and administrative actions.
          </p>
        </div>

        <button
          onClick={() => void loadAuditLogs()}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-primary hover:bg-background disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <div className="rounded-lg bg-brand-600/10 p-2">
              <Activity
                size={20}
                className="text-brand-600"
              />
            </div>

            <span className="text-xs text-text-muted">
              Matching filters
            </span>
          </div>

          <p className="mt-4 text-2xl font-semibold text-text-primary">
            {isLoading ? "—" : totalCount.toLocaleString()}
          </p>

          <p className="mt-1 text-sm text-text-secondary">
            Total matching events
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <div className="rounded-lg bg-success/10 p-2">
              <FileSearch
                size={20}
                className="text-success"
              />
            </div>

            <span className="text-xs text-text-muted">
              Current page
            </span>
          </div>

          <p className="mt-4 text-2xl font-semibold text-text-primary">
            {isLoading ? "—" : currentItems.length}
          </p>

          <p className="mt-1 text-sm text-text-secondary">
            Events displayed
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center justify-between">
            <div className="rounded-lg bg-warning/10 p-2">
              <CalendarDays
                size={20}
                className="text-warning"
              />
            </div>

            <span className="text-xs text-text-muted">
              Navigation
            </span>
          </div>

          <p className="mt-4 text-2xl font-semibold text-text-primary">
            {isLoading ? "—" : `${page} / ${Math.max(totalPages, 1)}`}
          </p>

          <p className="mt-1 text-sm text-text-secondary">
            Current page / total pages
          </p>
        </div>
      </div>

      {/* Search and filters */}
      <div className="rounded-xl border border-border bg-surface p-5 space-y-4">

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter
              size={18}
              className="text-brand-600"
            />

            <h2 className="font-semibold text-text-primary">
              Search and filters
            </h2>
          </div>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-sm font-medium text-brand-600 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* General search */}
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setPage(1);
            }}
            placeholder="Search by actor, action, target, or email..."
            className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-4 text-sm text-text-primary outline-none focus:border-brand-600"
          />
        </div>

        {/* Specific filters */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Action
            </label>

            <input
              type="text"
              value={actionFilter}
              onChange={(event) => {
                setActionFilter(event.target.value);
                setPage(1);
              }}
              placeholder="e.g. RegistrationApproved"
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-text-primary outline-none focus:border-brand-600"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Target type
            </label>

            <input
              type="text"
              value={targetTypeFilter}
              onChange={(event) => {
                setTargetTypeFilter(event.target.value);
                setPage(1);
              }}
              placeholder="e.g. User"
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-text-primary outline-none focus:border-brand-600"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Outcome
            </label>

            <select
              value={outcomeFilter}
              onChange={(event) => {
                setOutcomeFilter(event.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-text-primary outline-none focus:border-brand-600"
            >
              <option value="">All outcomes</option>
              <option value="Success">Success</option>
              <option value="Failure">Failure</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              From date (UTC)
            </label>

            <input
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(event) => {
                setFromDate(event.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-text-primary outline-none focus:border-brand-600"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              To date (UTC)
            </label>

            <input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(event) => {
                setToDate(event.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-text-primary outline-none focus:border-brand-600"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              Sort by
            </label>

            <button
              onClick={() =>
                setSortBy((current) =>
                  current === "newest" ? "oldest" : "newest"
                )
              }
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 py-2.5 text-sm font-medium text-text-primary hover:bg-surface"
            >
              {sortBy === "newest" ? (
                <>
                  <ArrowDown size={16} />
                  Newest first
                </>
              ) : (
                <>
                  <ArrowUp size={16} />
                  Oldest first
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Audit activity feed */}
      <div className="overflow-hidden rounded-xl border border-border bg-surface">

        <div className="flex flex-col gap-2 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-text-primary">
              Activity history
            </h2>

            <p className="mt-1 text-xs text-text-secondary">
              Select an event to inspect its complete details.
            </p>
          </div>

          <span className="text-xs text-text-muted">
            {totalCount.toLocaleString()} matching records
          </span>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center gap-3 p-12 text-center">
            <RefreshCw
              size={26}
              className="animate-spin text-brand-600"
            />

            <p className="text-sm text-text-secondary">
              Loading audit activity...
            </p>
          </div>
        ) : error ? (
          <div className="space-y-3 p-10 text-center">
            <p className="text-sm text-danger">{error}</p>

            <button
              onClick={() => void loadAuditLogs()}
              className="text-sm font-medium text-brand-600 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : currentItems.length === 0 ? (
          <div className="p-12 text-center">
            <FileSearch
              size={32}
              className="mx-auto text-text-muted"
            />

            <p className="mt-3 font-medium text-text-primary">
              No audit events found
            </p>

            <p className="mt-1 text-sm text-text-secondary">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {currentItems.map((log) => {
              const ActionIcon = getActionIcon(log.action);

              return (
                <button
                  key={log.auditLogId}
                  onClick={() => void handleOpenDetails(log)}
                  className="group flex w-full items-start gap-4 p-5 text-left transition-colors hover:bg-background/70"
                >
                  {/* Actor avatar */}
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-600/10 text-xs font-semibold text-brand-700">
                    {getInitials(log.actorName)}
                  </div>

                  {/* Event information */}
                  <div className="min-w-0 flex-1">

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-text-primary">
                        {log.actorName || "System"}
                      </span>

                      <span className="text-xs text-text-muted">
                        performed
                      </span>

                      <span className="inline-flex items-center gap-1 rounded-md bg-background px-2 py-1 text-xs font-medium text-text-secondary">
                        <ActionIcon size={13} />
                        {getActionLabel(log.action)}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-text-secondary">
                      Target:{" "}
                      <span className="font-medium text-text-primary">
                        {log.targetType}
                      </span>
                      {" "}#{log.targetId}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${getOutcomeStyle(log.outcome)}`}
                      >
                        {log.outcome.toLowerCase() === "success" ? (
                          <CheckCircle2 size={13} />
                        ) : (
                          <Activity size={13} />
                        )}

                        {log.outcome}
                      </span>

                      <span className="inline-flex items-center gap-1 text-xs text-text-muted">
                        <Clock size={13} />
                        {formatDateTime(log.occurredAtUtc)}
                      </span>
                    </div>
                  </div>

                  <ChevronRight
                    size={18}
                    className="mt-2 shrink-0 text-text-muted transition-transform group-hover:translate-x-1 group-hover:text-brand-600"
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!isLoading && !error && totalCount > 0 && (
          <div className="flex flex-col gap-4 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex flex-wrap items-center gap-3 text-sm text-text-secondary">
              <span>
                Showing {firstRecord}–{lastRecord} of {totalCount}
              </span>

              <select
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-border bg-background px-2 py-1.5 text-xs text-text-primary outline-none focus:border-brand-600"
              >
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size} per page
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((current) => current - 1)}
                disabled={!auditLogs?.hasPreviousPage}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm text-text-primary hover:bg-background disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <span className="min-w-16 text-center text-sm text-text-secondary">
                {page} / {totalPages}
              </span>

              <button
                onClick={() => setPage((current) => current + 1)}
                disabled={!auditLogs?.hasNextPage}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-sm text-text-primary hover:bg-background disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Audit details dialog */}
      {(selectedLog || isDetailsLoading || detailsError) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="audit-details-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-surface shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <h2
                  id="audit-details-title"
                  className="font-semibold text-text-primary"
                >
                  Audit event details
                </h2>

                <p className="mt-1 text-xs text-text-secondary">
                  Complete record information
                </p>
              </div>

              <button
                onClick={closeDetails}
                className="rounded-lg p-2 text-text-muted hover:bg-background hover:text-text-primary"
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            {isDetailsLoading ? (
              <div className="flex flex-col items-center gap-3 p-12">
                <RefreshCw
                  size={24}
                  className="animate-spin text-brand-600"
                />

                <p className="text-sm text-text-secondary">
                  Loading event details...
                </p>
              </div>
            ) : detailsError ? (
              <div className="p-8 text-center">
                <p className="text-sm text-danger">
                  {detailsError}
                </p>
              </div>
            ) : selectedLog ? (
              <div className="space-y-6 p-6">

                {/* Event overview */}
                <div className="rounded-xl border border-border bg-background p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-medium text-text-muted">
                      EVENT #{selectedLog.auditLogId}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${getOutcomeStyle(selectedLog.outcome)}`}
                    >
                      {selectedLog.outcome}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-semibold text-text-primary">
                    {getActionLabel(selectedLog.action)}
                  </h3>

                  <p className="mt-1 text-sm text-text-secondary">
                    {selectedLog.targetType} #{selectedLog.targetId}
                  </p>
                </div>

                {/* Actor information */}
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-text-primary">
                    Actor information
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-text-muted">
                        Name
                      </p>

                      <p className="mt-1 text-sm text-text-primary">
                        {selectedLog.actorName || "System"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-text-muted">
                        Email
                      </p>

                      <p className="mt-1 break-all text-sm text-text-primary">
                        {selectedLog.actorEmail || "Not available"}
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <p className="text-xs text-text-muted">
                        Actor user ID
                      </p>

                      <p className="mt-1 break-all font-mono text-xs text-text-secondary">
                        {selectedLog.actorUserId || "Not available"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border" />

                {/* Event information */}
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-text-primary">
                    Event information
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-text-muted">
                        Action
                      </p>

                      <p className="mt-1 text-sm text-text-primary">
                        {selectedLog.action}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-text-muted">
                        Target type
                      </p>

                      <p className="mt-1 text-sm text-text-primary">
                        {selectedLog.targetType}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-text-muted">
                        Target ID
                      </p>

                      <p className="mt-1 break-all text-sm text-text-primary">
                        {selectedLog.targetId}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-text-muted">
                        Occurred at
                      </p>

                      <p className="mt-1 text-sm text-text-primary">
                        {formatDateTime(selectedLog.occurredAtUtc)}
                      </p>

                      <p className="mt-1 text-xs text-text-muted">
                        {formatDate(selectedLog.occurredAtUtc)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border" />

                {/* Metadata */}
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-text-primary">
                    Event metadata
                  </h3>

                  {selectedLog.metadata ? (
                    <pre className="max-h-72 overflow-auto rounded-xl border border-border bg-background p-4 text-xs leading-relaxed text-text-secondary whitespace-pre-wrap break-words">
                      {(() => {
                        try {
                          return JSON.stringify(
                            JSON.parse(selectedLog.metadata),
                            null,
                            2
                          );
                        } catch {
                          return selectedLog.metadata;
                        }
                      })()}
                    </pre>
                  ) : (
                    <p className="rounded-lg border border-border bg-background p-4 text-sm text-text-muted">
                      No additional metadata was recorded for this event.
                    </p>
                  )}
                </div>
              </div>
            ) : null}

            <div className="flex justify-end border-t border-border px-6 py-4">
              <button
                onClick={closeDetails}
                className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-primary hover:bg-background"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
