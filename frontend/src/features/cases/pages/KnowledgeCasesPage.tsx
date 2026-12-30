
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  BookOpen,
  Search,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import CaseCard from "../components/CaseCard";
import CaseTable from "../components/CaseTable";

import { caseService } from "../services/caseService";
import { moduleService } from "../services/moduleService";

import type {
  KnowledgeCase,
  PaginatedCasesResponse,
} from "../types/case.types";

import type { ErpModule } from "../types/module.types";

type ViewMode = "cards" | "table";

const PAGE_SIZE = 12;

export default function KnowledgeCasesPage() {
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<ViewMode>("cards");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const [cases, setCases] = useState<KnowledgeCase[]>([]);
  const [pagination, setPagination] =
    useState<PaginatedCasesResponse | null>(null);

  const [modules, setModules] = useState<ErpModule[]>([]);
  const [selectedModuleId, setSelectedModuleId] = useState<number | "">("");
  const [moduleError, setModuleError] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Navigate to case details
  const handleCaseClick = (id: number) => {
    navigate(`/cases/${id}`);
  };

  // Load active ERP modules
  useEffect(() => {
    let isActive = true;

    const fetchModules = async () => {
      try {
        const data = await moduleService.getModules();

        if (isActive) {
          setModules(data);
          setModuleError(false);
        }
      } catch {
        if (isActive) {
          setModuleError(true);
        }
      }
    };

    void fetchModules();

    return () => {
      isActive = false;
    };
  }, []);

  // Load knowledge cases
  useEffect(() => {
    let isActive = true;

    const fetchCases = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await caseService.getCases({
          search: searchQuery.trim() || undefined,
          moduleId:
            selectedModuleId === "" ? undefined : selectedModuleId,
          sortBy: "newest",
          page,
          pageSize: PAGE_SIZE,
        });

        if (!isActive) return;

        setCases(response.items);
        setPagination(response);
      } catch {
        if (!isActive) return;

        setError(
          "Unable to load knowledge cases. Please check your connection and try again."
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    const timeoutId = window.setTimeout(() => {
      void fetchCases();
    }, 350);

    return () => {
      isActive = false;
      window.clearTimeout(timeoutId);
    };
  }, [searchQuery, selectedModuleId, page, refreshKey]);

  // Handle search
  const handleSearchChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearchQuery(event.target.value);
    setPage(1);
  };

  // Handle module filter
  const handleModuleChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const value = event.target.value;

    setSelectedModuleId(value === "" ? "" : Number(value));
    setPage(1);
  };

  // Retry API request
  const handleRetry = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const totalPages = pagination?.totalPages ?? 0;
  const totalCount = pagination?.totalCount ?? 0;

  return (
    <section className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          Knowledge Base
        </h1>

        <p className="mt-2 text-sm text-text-secondary">
          Browse and explore documented ERP cases and solutions.
        </p>
      </div>

      {/* Search and View Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search */}
        <div className="relative w-full lg:max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />

          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search cases by title, description, or keywords..."
            className="w-full rounded-lg border border-border bg-surface py-2.5 pl-10 pr-4 text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          {/* Module Filter */}
          <select
            value={selectedModuleId}
            onChange={handleModuleChange}
            disabled={modules.length === 0}
            aria-label="Filter cases by ERP module"
            className="rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-text-secondary outline-none transition-colors focus:border-brand-600 disabled:opacity-60"
          >
            <option value="">
              {moduleError ? "Modules unavailable" : "All modules"}
            </option>

            {modules.map((module) => (
              <option
                key={module.moduleId}
                value={module.moduleId}
              >
                {module.name}
              </option>
            ))}
          </select>

          {/* View Toggle */}
          <div className="flex items-center rounded-lg border border-border bg-surface p-1">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              aria-label="Card view"
              aria-pressed={viewMode === "cards"}
              className={`rounded-md p-2 transition-colors ${
                viewMode === "cards"
                  ? "bg-surface-secondary text-brand-700"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              <LayoutGrid size={18} />
            </button>

            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-label="Table view"
              aria-pressed={viewMode === "table"}
              className={`rounded-md p-2 transition-colors ${
                viewMode === "table"
                  ? "bg-surface-secondary text-brand-700"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Results Count */}
      {!isLoading && !error && (
        <p className="text-sm text-text-secondary">
          Showing {cases.length} of {totalCount} knowledge cases
        </p>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-border bg-surface">
          <RefreshCw
            size={28}
            className="animate-spin text-brand-600"
          />

          <p className="mt-4 text-sm text-text-secondary">
            Loading knowledge cases...
          </p>
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-border bg-surface p-8 text-center">
          <p className="font-semibold text-text-primary">
            Something went wrong
          </p>

          <p className="mt-2 max-w-md text-sm text-text-secondary">
            {error}
          </p>

          <button
            type="button"
            onClick={handleRetry}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && cases.length === 0 && (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-border bg-surface p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500/10">
            <BookOpen size={30} className="text-brand-600" />
          </div>

          <h2 className="mt-5 text-lg font-semibold text-text-primary">
            No knowledge cases found
          </h2>

          <p className="mt-2 max-w-md text-sm text-text-secondary">
            {searchQuery || selectedModuleId !== ""
              ? "No cases match your selected search and filters. Try changing them."
              : "There are currently no published knowledge cases available."}
          </p>
        </div>
      )}

      {/* Cases Display */}
      {!isLoading && !error && cases.length > 0 && (
        <>
          {viewMode === "cards" ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {cases.map((knowledgeCase) => (
                <CaseCard
                  key={knowledgeCase.caseId}
                  knowledgeCase={knowledgeCase}
                  onClick={handleCaseClick}
                />
              ))}
            </div>
          ) : (
            <CaseTable
              cases={cases}
              onCaseClick={handleCaseClick}
            />
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-text-secondary">
                Page {page} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!pagination?.hasPreviousPage}
                  onClick={() => setPage((current) => current - 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={!pagination?.hasNextPage}
                  onClick={() => setPage((current) => current + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-secondary disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
