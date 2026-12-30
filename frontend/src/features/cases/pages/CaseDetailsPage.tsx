
import { useEffect, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  RefreshCw,
  CalendarDays,
  FileText,
  Database,
  Code2,
  AlertTriangle,
  Paperclip,
  UserRound,
  Tag,
  BookOpen,
  Download,
} from "lucide-react";

import { caseService } from "../services/caseService";
import { attachmentService } from "../services/attachmentService";
import type { CaseDetails } from "../types/caseDetails.types";

interface DetailSectionProps {
  title: string;
  children: ReactNode;
  icon?: ReactNode;
}

function DetailSection({
  title,
  children,
  icon,
}: DetailSectionProps) {
  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-2">
        {icon && (
          <span className="text-brand-600">
            {icon}
          </span>
        )}

        <h2 className="text-base font-semibold text-text-primary">
          {title}
        </h2>
      </div>

      {children}
    </section>
  );
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function CaseDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [caseDetails, setCaseDetails] = useState<CaseDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [downloadingAttachmentId, setDownloadingAttachmentId] =
    useState<number | null>(null);
  const [attachmentDownloadError, setAttachmentDownloadError] =
    useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    const fetchDetails = async () => {
      if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        if (isActive) {
          setError("Invalid case ID.");
          setIsLoading(false);
        }
        return;
      }

      if (isActive) {
        setIsLoading(true);
        setError(null);
      }

      try {
        const data = await caseService.getCaseDetails(Number(id));

        if (isActive) {
          setCaseDetails(data);
        }
      } catch {
        if (isActive) {
          setError(
            "Unable to load this case. It may not exist or may no longer be published."
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void fetchDetails();

    return () => {
      isActive = false;
    };
  }, [id, refreshKey]);

  // Download an attachment
  const handleAttachmentDownload = async (
    attachmentId: number,
    fileName: string
  ) => {
    setDownloadingAttachmentId(attachmentId);
    setAttachmentDownloadError(null);

    let objectUrl: string | null = null;

    try {
      const file = await attachmentService.downloadAttachment(attachmentId);

      objectUrl = window.URL.createObjectURL(file);

      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = fileName;

      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setAttachmentDownloadError(
        `Unable to download "${fileName}". Please try again.`
      );
    } finally {
if (objectUrl) {
  const urlToRevoke = objectUrl;

  window.setTimeout(() => {
    window.URL.revokeObjectURL(urlToRevoke);
  }, 1000);
}

      setDownloadingAttachmentId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Back Navigation */}
      <button
        type="button"
        onClick={() => navigate("/cases")}
        className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-surface-secondary hover:text-text-primary"
      >
        <ArrowLeft size={16} />
        Back to Knowledge Cases
      </button>

      {/* Loading State */}
      {isLoading && (
        <div className="rounded-xl border border-border bg-surface p-10 text-center">
          <RefreshCw
            size={24}
            className="mx-auto animate-spin text-brand-600"
          />

          <p className="mt-3 text-sm text-text-secondary">
            Loading case documentation...
          </p>
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div className="rounded-xl border border-border bg-surface p-8 text-center">
          <p className="font-medium text-text-primary">
            Unable to load case
          </p>

          <p className="mt-2 text-sm text-text-secondary">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setRefreshKey((current) => current + 1)}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      )}

      {/* Case Documentation */}
      {!isLoading && !error && caseDetails && (
        <div className="space-y-5">
          {/* Case Header */}
          <header className="rounded-xl border border-border bg-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success">
                Published
              </span>

              <span className="rounded-full bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-700">
                Revision #{caseDetails.revisionId}
              </span>

              {caseDetails.isOwner && (
                <span className="rounded-full bg-surface-secondary px-3 py-1 text-xs font-medium text-text-secondary">
                  Your case
                </span>
              )}
            </div>

            <h1 className="mt-4 text-2xl font-bold leading-tight text-text-primary sm:text-3xl">
              {caseDetails.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-text-secondary">
              <span className="inline-flex items-center gap-2">
                <BookOpen size={15} />
                {caseDetails.moduleName}
              </span>

              {caseDetails.erpVersion && (
                <span>
                  ERP Version: {caseDetails.erpVersion}
                </span>
              )}

              <span>
                Documentation Version: {caseDetails.versionNumber}
              </span>
            </div>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-5 text-xs text-text-muted">
              <span className="inline-flex items-center gap-2">
                <CalendarDays size={14} />
                Published {formatDate(caseDetails.publishedAtUtc)}
              </span>

              <span className="inline-flex items-center gap-2">
                <CalendarDays size={14} />
                Created {formatDate(caseDetails.createdAtUtc)}
              </span>
            </div>

            {/* Author Information */}
            {(caseDetails.authorName ||
              caseDetails.authorEmail ||
              caseDetails.submittedByName ||
              caseDetails.submittedByEmail) && (
              <div className="mt-5 border-t border-border pt-5">
                <div className="flex flex-wrap gap-x-8 gap-y-4">
                  {(caseDetails.authorName || caseDetails.authorEmail) && (
                    <div>
                      <p className="text-xs font-medium text-text-muted">
                        Original Author
                      </p>

                      <p className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-text-primary">
                        <UserRound size={15} />
                        {caseDetails.authorName || "Unavailable"}
                      </p>

                      {caseDetails.authorEmail && (
                        <p className="mt-1 text-xs text-text-secondary">
                          {caseDetails.authorEmail}
                        </p>
                      )}
                    </div>
                  )}

                  {(caseDetails.submittedByName ||
                    caseDetails.submittedByEmail) && (
                    <div>
                      <p className="text-xs font-medium text-text-muted">
                        Submitted By
                      </p>

                      <p className="mt-1 text-sm font-medium text-text-primary">
                        {caseDetails.submittedByName || "Unavailable"}
                      </p>

                      {caseDetails.submittedByEmail && (
                        <p className="mt-1 text-xs text-text-secondary">
                          {caseDetails.submittedByEmail}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </header>

          {/* Problem Description */}
          <DetailSection
            title="Problem Description"
            icon={<FileText size={18} />}
          >
            <p className="whitespace-pre-wrap text-sm leading-7 text-text-secondary">
              {caseDetails.problemDescription}
            </p>

            {caseDetails.errorMessage && (
              <div className="mt-5 rounded-lg border border-danger/20 bg-danger/5 p-4">
                <p className="mb-2 text-xs font-semibold text-danger">
                  Error Message
                </p>

                <pre className="overflow-x-auto whitespace-pre-wrap break-words text-sm text-text-primary">
                  {caseDetails.errorMessage}
                </pre>
              </div>
            )}
          </DetailSection>

          {/* Root Cause */}
          {caseDetails.rootCause && (
            <DetailSection title="Root Cause">
              <p className="whitespace-pre-wrap text-sm leading-7 text-text-secondary">
                {caseDetails.rootCause}
              </p>
            </DetailSection>
          )}

          {/* Troubleshooting Steps */}
          <DetailSection title="Troubleshooting Steps">
            <p className="whitespace-pre-wrap text-sm leading-7 text-text-secondary">
              {caseDetails.troubleshootingSteps}
            </p>
          </DetailSection>

          {/* Solution */}
          <DetailSection title="Solution">
            <p className="whitespace-pre-wrap text-sm leading-7 text-text-secondary">
              {caseDetails.solution}
            </p>
          </DetailSection>

          {/* Verification */}
          <DetailSection title="Verification Steps">
            <p className="whitespace-pre-wrap text-sm leading-7 text-text-secondary">
              {caseDetails.verificationSteps}
            </p>
          </DetailSection>

          {/* SQL Script */}
          {caseDetails.sqlScript && (
            <DetailSection
              title="SQL Script"
              icon={<Database size={18} />}
            >
              <pre className="overflow-x-auto rounded-lg bg-surface-secondary p-4 text-sm leading-6 text-text-primary">
                <code>{caseDetails.sqlScript}</code>
              </pre>
            </DetailSection>
          )}

          {/* Code Explanation */}
          {caseDetails.codeExplanation && (
            <DetailSection
              title="Code Explanation"
              icon={<Code2 size={18} />}
            >
              <p className="whitespace-pre-wrap text-sm leading-7 text-text-secondary">
                {caseDetails.codeExplanation}
              </p>
            </DetailSection>
          )}

          {/* Warnings and Risks */}
          {caseDetails.warningsAndRisks && (
            <section className="rounded-xl border border-warning/30 bg-warning/5 p-5 sm:p-6">
              <div className="mb-3 flex items-center gap-2">
                <AlertTriangle size={19} className="text-warning" />

                <h2 className="text-base font-semibold text-text-primary">
                  Warnings and Risks
                </h2>
              </div>

              <p className="whitespace-pre-wrap text-sm leading-7 text-text-secondary">
                {caseDetails.warningsAndRisks}
              </p>
            </section>
          )}

          {/* Keywords */}
          {caseDetails.keywords.length > 0 && (
            <DetailSection
              title="Keywords"
              icon={<Tag size={18} />}
            >
              <div className="flex flex-wrap gap-2">
                {caseDetails.keywords.map((keyword, index) => (
                  <span
                    key={`${keyword}-${index}`}
                    className="rounded-lg bg-surface-secondary px-3 py-1.5 text-xs font-medium text-text-secondary"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </DetailSection>
          )}

          {/* Attachments */}
          {caseDetails.attachments.length > 0 && (
            <DetailSection
              title="Attachments"
              icon={<Paperclip size={18} />}
            >
              {attachmentDownloadError && (
                <div
                  role="alert"
                  className="mb-4 rounded-lg border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger"
                >
                  {attachmentDownloadError}
                </div>
              )}

              <div className="space-y-3">
                {caseDetails.attachments.map((attachment) => {
                  const isDownloading =
                    downloadingAttachmentId === attachment.attachmentId;

                  return (
                    <div
                      key={attachment.attachmentId}
                      className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-500/10">
                          <FileText size={18} className="text-brand-600" />
                        </div>

                        <div className="min-w-0">
                          <p className="break-all text-sm font-medium text-text-primary">
                            {attachment.displayFileName}
                          </p>

                          <p className="mt-1 text-xs text-text-muted">
                            {attachment.contentType}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                        <div className="text-xs text-text-muted sm:text-right">
                          <p>{formatFileSize(attachment.sizeBytes)}</p>

                          <p className="mt-1">
                            Uploaded {formatDate(attachment.uploadedAtUtc)}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={downloadingAttachmentId !== null}
                          onClick={() =>
                            void handleAttachmentDownload(
                              attachment.attachmentId,
                              attachment.displayFileName
                            )
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isDownloading ? (
                            <>
                              <RefreshCw
                                size={14}
                                className="animate-spin"
                              />
                              Downloading...
                            </>
                          ) : (
                            <>
                              <Download size={14} />
                              Download
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </DetailSection>
          )}

          {/* Related Cases */}
          {caseDetails.relatedCases.length > 0 && (
            <DetailSection
              title="Related Cases"
              icon={<BookOpen size={18} />}
            >
              <div className="space-y-2">
                {caseDetails.relatedCases.map((relatedCase) => (
                  <button
                    key={relatedCase.caseId}
                    type="button"
                    onClick={() => navigate(`/cases/${relatedCase.caseId}`)}
                    className="flex w-full flex-col gap-1 rounded-lg border border-border p-4 text-left transition-colors hover:border-brand-500/50 hover:bg-surface-secondary/50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span className="text-sm font-medium text-text-primary">
                      {relatedCase.title}
                    </span>

                    <span className="text-xs text-text-muted">
                      {relatedCase.moduleName}
                    </span>
                  </button>
                ))}
              </div>
            </DetailSection>
          )}
        </div>
      )}
    </div>
  );
}
