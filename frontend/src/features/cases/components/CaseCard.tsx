
import { CalendarDays, FileText } from "lucide-react";
import type { KnowledgeCase } from "../types/case.types";

interface CaseCardProps {
  knowledgeCase: KnowledgeCase;
  onClick?: (id: number) => void;
}

export default function CaseCard({
  knowledgeCase,
  onClick,
}: CaseCardProps) {
  return (
    <article
      onClick={() => onClick?.(knowledgeCase.caseId)}
      className="group flex h-full cursor-pointer flex-col rounded-xl border border-border bg-surface p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-500/50 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-500/10">
            <FileText size={18} className="text-brand-600" />
          </div>

          <span className="truncate text-xs font-medium text-text-muted">
            Revision #{knowledgeCase.revisionId}
          </span>
        </div>

        <span className="shrink-0 rounded-full bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
          Published
        </span>
      </div>

      <div className="mt-4 flex-1">
        <span className="inline-block rounded-md bg-surface-secondary px-2 py-1 text-xs font-medium text-text-secondary">
          {knowledgeCase.moduleName}
        </span>

        <h3 className="mt-3 line-clamp-2 text-base font-semibold text-text-primary transition-colors group-hover:text-brand-700">
          {knowledgeCase.title}
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-6 text-text-secondary">
          {knowledgeCase.problemSummary}
        </p>

        {knowledgeCase.keywords.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {knowledgeCase.keywords.slice(0, 3).map((keyword) => (
              <span
                key={keyword}
                className="rounded-md bg-surface-secondary px-2 py-1 text-xs text-text-muted"
              >
                {keyword}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-xs text-text-muted">
        <span>
          {knowledgeCase.versionNumber != null
            ? `Version ${knowledgeCase.versionNumber}`
            : "Version unavailable"}
        </span>

        <span className="inline-flex items-center gap-1.5">
          <CalendarDays size={14} />
          {new Date(knowledgeCase.publishedAtUtc).toLocaleDateString()}
        </span>
      </div>
    </article>
  );
}
