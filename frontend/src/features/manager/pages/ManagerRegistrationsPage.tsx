
import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  UserRound,
  Mail,
  CalendarDays,
  Check,
  X,
} from "lucide-react";

import { managerRegistrationService } from "../services/managerRegistrationService";

import type { PendingRegistration } from "../types/manager.types";

export default function ManagerRegistrationsPage() {
  const [registrations, setRegistrations] = useState<PendingRegistration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const [rejectionRequestId, setRejectionRequestId] = useState<number | null>(null);
  const [decisionNote, setDecisionNote] = useState("");

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadRegistrations = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const data =
        await managerRegistrationService.getPendingRegistrations();

      setRegistrations(data);
    } catch {
      setError("Unable to load pending registration requests.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRegistrations();
  }, [loadRegistrations]);

  const handleApprove = async (registration: PendingRegistration) => {
    const confirmed = window.confirm(
      `Are you sure you want to approve ${registration.fullName}?`
    );

    if (!confirmed) return;

    setProcessingId(registration.registrationRequestId);
    setError("");
    setSuccessMessage("");

    try {
      const response =
        await managerRegistrationService.approveRegistration(
          registration.registrationRequestId
        );

      setSuccessMessage(response.message);
      await loadRegistrations();
    } catch {
      setError("Unable to approve this registration. Please try again.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (registration: PendingRegistration) => {
    setProcessingId(registration.registrationRequestId);
    setError("");
    setSuccessMessage("");

    try {
      const response =
        await managerRegistrationService.rejectRegistration(
          registration.registrationRequestId,
          { decisionNote: decisionNote.trim() || undefined }
        );

      setSuccessMessage(response.message);
      setRejectionRequestId(null);
      setDecisionNote("");

      await loadRegistrations();
    } catch {
      setError("Unable to reject this registration. Please try again.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <section className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            Registration Requests
          </h1>

          <p className="mt-2 text-sm text-text-secondary">
            Review and manage employee account registration requests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadRegistrations()}
          disabled={isLoading || processingId !== null}
          className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium transition-colors hover:bg-surface-secondary"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div
          role="status"
          className="rounded-lg border border-border bg-surface p-4 text-sm text-text-primary"
        >
          {successMessage}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="rounded-lg bg-danger/10 p-4 text-sm text-danger"
        >
          {error}
        </div>
      )}

      {/* Request Count */}
      <div className="rounded-xl border border-border bg-surface p-5">
        <p className="text-sm text-text-secondary">
          Pending requests
        </p>

        <p className="mt-2 text-3xl font-bold text-brand-600">
          {registrations.length}
        </p>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="rounded-xl border border-border bg-surface p-8 text-center">
          <p className="text-sm text-text-secondary">
            Loading registration requests...
          </p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && registrations.length === 0 && (
        <div className="rounded-xl border border-border bg-surface p-10 text-center">
          <UserRound
            size={32}
            className="mx-auto text-text-muted"
          />

          <h2 className="mt-4 font-semibold">
            No pending requests
          </h2>

          <p className="mt-2 text-sm text-text-secondary">
            New employee registrations will appear here.
          </p>
        </div>
      )}

      {/* Registration List */}
      {!isLoading && registrations.length > 0 && (
        <div className="space-y-4">
          {registrations.map((registration) => {
            const isProcessing =
              processingId === registration.registrationRequestId;

            const isRejecting =
              rejectionRequestId === registration.registrationRequestId;

            return (
              <article
                key={registration.registrationRequestId}
                className="rounded-xl border border-border bg-surface p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-semibold">
                      {registration.fullName}
                    </h2>

                    <div className="mt-3 space-y-2 text-sm text-text-secondary">
                      <p className="flex items-center gap-2">
                        <Mail size={15} />
                        {registration.email}
                      </p>

                      <p className="flex items-center gap-2">
                        <CalendarDays size={15} />
                        {new Date(
                          registration.submittedAtUtc
                        ).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <span className="rounded-full bg-warning/10 px-3 py-1 text-xs font-medium text-warning">
                    {registration.status}
                  </span>
                </div>

                {/* Rejection Note */}
                {isRejecting && (
                  <div className="mt-5 space-y-3 border-t border-border pt-4">
                    <label
                      htmlFor={`decision-note-${registration.registrationRequestId}`}
                      className="block text-sm font-medium"
                    >
                      Rejection note (optional)
                    </label>

                    <textarea
                      id={`decision-note-${registration.registrationRequestId}`}
                      value={decisionNote}
                      onChange={(event) =>
                        setDecisionNote(event.target.value)
                      }
                      maxLength={1000}
                      rows={3}
                      placeholder="Explain why this registration is being rejected..."
                      className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-brand-500"
                    />

                    <p className="text-xs text-text-muted">
                      {decisionNote.length}/1000 characters
                    </p>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => void handleReject(registration)}
                        className="rounded-lg bg-danger px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                      >
                        {isProcessing ? "Rejecting..." : "Confirm Rejection"}
                      </button>

                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => {
                          setRejectionRequestId(null);
                          setDecisionNote("");
                        }}
                        className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-surface-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Actions */}
                {!isRejecting && (
                  <div className="mt-5 flex flex-wrap gap-3 border-t border-border pt-4">
                    <button
                      type="button"
                      disabled={processingId !== null}
                      onClick={() => void handleApprove(registration)}
                      className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                    >
                      <Check size={16} />
                      {isProcessing ? "Processing..." : "Approve"}
                    </button>

                    <button
                      type="button"
                      disabled={processingId !== null}
                      onClick={() => {
                        setRejectionRequestId(
                          registration.registrationRequestId
                        );
                        setDecisionNote("");
                      }}
                      className="flex items-center gap-2 rounded-lg border border-danger/30 px-4 py-2 text-sm font-semibold text-danger transition hover:bg-danger/10 disabled:opacity-60"
                    >
                      <X size={16} />
                      Reject
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
