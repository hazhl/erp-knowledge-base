
import { CalendarDays, Eye } from "lucide-react";
import type { KnowledgeCase } from "../types/case.types";

interface CaseTableProps {
  cases: KnowledgeCase[];
  onCaseClick?: (id: number) => void;
}

export default function CaseTable({
  cases,
  onCaseClick,
}: CaseTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface-secondary/50">
            <tr>
              <th className="px-5 py-4 font-semibold text-text-secondary">
                Case
              </th>
              <th className="px-5 py-4 font-semibold text-text-secondary">
                Module
              </th>
              <th className="px-5 py-4 font-semibold text-text-secondary">
                Version
              </th>
              <th className="px-5 py-4 font-semibold text-text-secondary">
                Published
              </th>
              <th className="px-5 py-4 text-right font-semibold text-text-secondary">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {cases.map((knowledgeCase) => (
              <tr
                key={knowledgeCase.caseId}
                className="transition-colors hover:bg-surface-secondary/40"
              >
                <td className="max-w-xs px-5 py-4">
                  <p className="font-medium text-text-primary">
                    {knowledgeCase.title}
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    Revision #{knowledgeCase.revisionId}
                  </p>
                </td>

                <td className="px-5 py-4 text-text-secondary">
                  {knowledgeCase.moduleName}
                </td>

                <td className="px-5 py-4 text-text-secondary">
                  {knowledgeCase.versionNumber ?? "—"}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-text-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={14} />
                    {new Date(
                      knowledgeCase.publishedAtUtc
                    ).toLocaleDateString()}
                  </span>
                </td>

                <td className="px-5 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => onCaseClick?.(knowledgeCase.caseId)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-500/10"
                  >
                    <Eye size={15} />
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
