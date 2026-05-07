"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import {
  X,
  Calendar,
  ArrowRight,
  Clock,
  User,
  Building2,
  MapPin,
  Briefcase,
  Star,
  DollarSign,
  FileText,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from "lucide-react";

type Project = {
  id: number;
  jobTitle: string;
  projectScope: string;
  startDate: string | Date;
  endDate: string | Date;
  status: string;
  negotiatedRate: number | null;
  negotiatedRateType: string | null;
  createdAt: string | Date;
  contractorName: string;
  contractorTrade: string;
  contractorPrimarySkill: string | null;
  contractorLocation: string | null;
  contractorExperience: number | null;
  clientCompany: string;
  clientEmail: string;
};

type Props = {
  project: Project;
  isVendorMode: boolean;
  isLoading: boolean;
  onClose: () => void;
  onComplete: (id: number) => void;
  onCancel: (id: number) => void;
};

type ConfirmAction = "complete" | "cancel" | null;

function getProgress(start: Date | string, end: Date | string) {
  const now = new Date();
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (now < startDate) return 0;
  if (now > endDate) return 100;
  const total = endDate.getTime() - startDate.getTime();
  const elapsed = now.getTime() - startDate.getTime();
  return Math.round((elapsed / total) * 100);
}

function getDaysStatus(startDate: string | Date, endDate: string | Date) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const now = new Date();
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  if (now < start) {
    const days = Math.ceil((start.getTime() - now.getTime()) / 86400000);
    return { status: "future", value: days };
  }
  const daysLeft = Math.ceil((end.getTime() - now.getTime()) / 86400000);
  if (daysLeft < 0) return { status: "past", value: daysLeft };
  return { status: "active", value: daysLeft };
}

function getDuration(start: string | Date, end: string | Date) {
  const days = Math.round(
    (new Date(end).getTime() - new Date(start).getTime()) / 86400000
  );
  if (days < 7) return `${days}d`;
  const weeks = Math.round(days / 7);
  if (weeks < 5) return `${weeks}w`;
  const months = Math.round(days / 30);
  return `${months}mo`;
}

export function ManageProjectSheet({
  project,
  isVendorMode,
  isLoading,
  onClose,
  onComplete,
  onCancel,
}: Props) {
  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);

  const progress = getProgress(project.startDate, project.endDate);
  const daysInfo = getDaysStatus(project.startDate, project.endDate);
  const duration = getDuration(project.startDate, project.endDate);

  const statusLabel =
    daysInfo.status === "past"
      ? "Pending Closure"
      : daysInfo.status === "future"
      ? "Upcoming"
      : "In Progress";

  const statusClass =
    daysInfo.status === "past"
      ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
      : daysInfo.status === "future"
      ? "bg-blue-500/10 text-blue-600 border border-blue-500/20"
      : "bg-success/10 text-success border border-success/20";

  function handleConfirm() {
    if (confirmAction === "complete") onComplete(project.id);
    else if (confirmAction === "cancel") onCancel(project.id);
    setConfirmAction(null);
  }

  return (
    <>
      {/* Backdrop — full screen, above nav */}
      <div
        className="fixed inset-0 bg-black/40 z-[65] backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sheet panel — full height, above nav */}
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-[480px] bg-bg-card z-[66] shadow-2xl border-l border-border flex flex-col">
        {/* Sheet Header */}
        <div className="px-5 py-4 border-b border-border bg-bg-card shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Briefcase className="text-primary w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-text-primary text-base leading-snug truncate">
                  {project.jobTitle}
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Since {formatDate(project.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Badge
                variant="default"
                className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 ${statusClass}`}
              >
                {statusLabel}
              </Badge>
              <button
                onClick={onClose}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-section transition-colors"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-5 space-y-4">

            {/* Resource / Client */}
            <section>
              <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-2">
                {isVendorMode ? "Client" : "Resource"}
              </p>
              <div className="bg-bg-section border border-border/60 rounded-xl p-4">
                {isVendorMode ? (
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Building2 className="text-primary w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-text-primary text-sm">{project.clientCompany}</p>
                      <p className="text-xs text-text-muted">{project.clientEmail}</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                        <User className="text-primary w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-text-primary text-sm">{project.contractorName}</p>
                          <Badge variant="default" className="text-[9px] uppercase font-bold px-1.5 py-0 h-4 shrink-0">
                            {project.contractorTrade}
                          </Badge>
                        </div>
                        {project.contractorPrimarySkill && (
                          <p className="text-xs text-text-muted truncate">{project.contractorPrimarySkill}</p>
                        )}
                      </div>
                    </div>
                    {(project.contractorLocation || project.contractorExperience != null) && (
                      <div className="flex gap-4 pt-1 border-t border-border/40">
                        {project.contractorLocation && (
                          <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                            <MapPin size={11} className="text-text-muted shrink-0" />
                            {project.contractorLocation}
                          </div>
                        )}
                        {project.contractorExperience != null && (
                          <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                            <Star size={11} className="text-text-muted shrink-0" />
                            {project.contractorExperience} yr{project.contractorExperience !== 1 ? "s" : ""} exp
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Rate */}
            {project.negotiatedRate != null && (
              <section>
                <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-2">
                  Agreed Rate
                </p>
                <div className="bg-bg-section border border-border/60 rounded-xl p-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-success/10 flex items-center justify-center shrink-0">
                    <DollarSign className="text-success w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-text-primary">
                      ${project.negotiatedRate.toLocaleString()}
                      {project.negotiatedRateType && (
                        <span className="text-xs font-normal text-text-muted ml-1.5 capitalize">
                          / {project.negotiatedRateType}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Project Scope */}
            <section>
              <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <FileText size={11} />
                Project Scope
              </p>
              <div className="bg-bg-section border border-border/60 rounded-xl p-4">
                <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-wrap">
                  {project.projectScope}
                </p>
              </div>
            </section>

            {/* Timeline */}
            <section>
              <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-2">
                Timeline
              </p>
              <div className="bg-bg-section border border-border/60 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
                    <Calendar size={13} className="text-primary shrink-0" />
                    {formatDate(project.startDate)}
                    <ArrowRight size={11} className="text-text-muted" />
                    {formatDate(project.endDate)}
                  </div>
                  <span className="text-xs text-text-muted bg-border/50 px-2 py-0.5 rounded-full font-medium">
                    {duration}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className={`flex items-center gap-1.5 text-sm font-semibold ${
                    daysInfo.status === "past" ? "text-success"
                    : daysInfo.status === "future" ? "text-blue-500"
                    : "text-callout"
                  }`}>
                    {daysInfo.status !== "past" && <Clock size={13} />}
                    {daysInfo.status === "future"
                      ? `Starts in ${daysInfo.value} day${daysInfo.value !== 1 ? "s" : ""}`
                      : daysInfo.status === "active"
                      ? daysInfo.value === 0 ? "Ending today" : `${daysInfo.value} day${daysInfo.value !== 1 ? "s" : ""} left`
                      : "Timeline complete"}
                  </div>
                  <span className="text-sm font-bold text-primary">{progress}%</span>
                </div>

                <div className="h-2 w-full bg-border/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-700"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </section>

          </div>
        </div>

        {/* Footer actions */}
        <div className="shrink-0 border-t border-border px-5 py-4 bg-bg-card">
          {confirmAction === null ? (
            <div className="flex gap-2.5">
              <Button
                variant="secondary"
                className="flex-1 h-10 font-semibold text-sm gap-2 text-success border-success/25 hover:bg-success/8 hover:border-success/40"
                onClick={() => setConfirmAction("complete")}
                disabled={isLoading}
              >
                <CheckCircle2 size={15} />
                Complete
              </Button>
              <Button
                variant="secondary"
                className="flex-1 h-10 font-semibold text-sm gap-2 text-danger border-danger/25 hover:bg-danger/8 hover:border-danger/40"
                onClick={() => setConfirmAction("cancel")}
                disabled={isLoading}
              >
                <XCircle size={15} />
                Cancel Project
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200">
                <AlertTriangle size={15} className="text-amber-500 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700 leading-relaxed">
                  {confirmAction === "complete"
                    ? "Mark this project as completed? This cannot be undone."
                    : "Cancel this project? The resource will be notified immediately."}
                </p>
              </div>
              <div className="flex gap-2.5">
                <Button
                  variant="secondary"
                  className="flex-1 h-9 text-sm font-semibold"
                  onClick={() => setConfirmAction(null)}
                  disabled={isLoading}
                >
                  Go Back
                </Button>
                <Button
                  className={`flex-1 h-9 text-sm font-semibold text-white ${
                    confirmAction === "complete"
                      ? "bg-success hover:bg-success/90"
                      : "bg-danger hover:bg-danger/90"
                  }`}
                  onClick={handleConfirm}
                  disabled={isLoading}
                >
                  {isLoading
                    ? "Saving..."
                    : confirmAction === "complete"
                    ? "Yes, Complete"
                    : "Yes, Cancel"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
