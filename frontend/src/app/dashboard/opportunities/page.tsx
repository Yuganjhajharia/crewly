"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { trpc } from "@/lib/trpc/client";
import {
  Clock, IndianRupee, MapPin, Building, Loader2,
  Users, Briefcase, CheckCircle,
} from "lucide-react";
import { format } from "date-fns";
import { ProposeBenchModal } from "@/components/modals/ProposeBenchModal";
import { SKILLS, LOCATIONS } from "@/constants";
import { EmptyState } from "@/components/ui/empty-state";

export default function OpportunitiesPage() {
  const [filters, setFilters] = useState({ skill: "", workMode: "", location: "" });
  const [debouncedSkill, setDebouncedSkill] = useState("");
  const [proposingForReq, setProposingForReq] = useState<{ id: number; title: string } | null>(null);
  const [successReqId, setSuccessReqId] = useState<number | null>(null);

  const handleSearchChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilters((prev) => ({ ...prev, skill: e.target.value }));
    setTimeout(() => setDebouncedSkill(e.target.value), 300);
  };

  const { data: requirements, isLoading } = trpc.requirements.getAll.useQuery({
    skill: debouncedSkill || undefined,
    workMode: filters.workMode === "all" ? undefined : filters.workMode || undefined,
    location: filters.location || undefined,
  });

  const handlePropose = (id: number, title: string) => setProposingForReq({ id, title });

  const handleProposalSuccess = () => {
    const reqId = proposingForReq?.id;
    setProposingForReq(null);
    if (reqId) {
      setSuccessReqId(reqId);
      setTimeout(() => setSuccessReqId(null), 3000);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-text-muted uppercase tracking-widest mb-1">Vendor</p>
          <h1 className="text-2xl font-semibold text-text-primary tracking-tight">Job Board</h1>
          <p className="text-sm text-text-secondary mt-1">
            Browse active requirements and propose your bench resources
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 p-4 bg-white border border-border rounded-2xl">
        <div className="flex-1">
          <Select
            value={filters.skill}
            onChange={handleSearchChange}
            options={[{ value: "", label: "All Skills" }, ...SKILLS.map((s) => ({ value: s, label: s }))]}
          />
        </div>
        <div className="w-full md:w-44">
          <Select
            value={filters.workMode}
            onChange={(e) => setFilters((p) => ({ ...p, workMode: e.target.value }))}
            options={[
              { value: "all", label: "All Work Modes" },
              { value: "offshore", label: "Offshore" },
              { value: "onsite", label: "Onsite" },
              { value: "open", label: "Open / Flexible" },
            ]}
          />
        </div>
        <div className="w-full md:w-44">
          <Select
            value={filters.location}
            onChange={(e) => setFilters((p) => ({ ...p, location: e.target.value }))}
            options={[{ value: "", label: "Any Location" }, ...LOCATIONS.map((l) => ({ value: l, label: l }))]}
          />
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={28} className="animate-spin text-primary" />
        </div>
      ) : !requirements?.length ? (
        <EmptyState
          title="No opportunities found"
          description="There are no active requirements matching your current filters. Try adjusting your search criteria."
          imageSrc="/illustrations/empty-opportunities.png"
          primaryAction={{
            label: "Update Your Bench",
            onClick: () => (window.location.href = "/dashboard/bench"),
          }}
          secondaryAction={
            filters.skill || (filters.workMode && filters.workMode !== "all") || filters.location
              ? {
                  label: "Clear Filters",
                  onClick: () => { setFilters({ skill: "", workMode: "all", location: "" }); setDebouncedSkill(""); },
                }
              : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {requirements.map((req) => (
            <Card key={req.id} className="flex flex-col relative overflow-hidden">
              {/* Visibility ribbon */}
              {req.visibility === "targeted" && (
                <div className="absolute top-0 right-0 overflow-hidden w-16 h-16">
                  <div className="absolute top-3 right-[-18px] bg-secondary text-text-primary text-[9px] font-bold uppercase tracking-widest px-7 py-0.5 rotate-45">
                    Invited
                  </div>
                </div>
              )}
              {req.visibility === "network" && (
                <div className="absolute top-0 right-0 overflow-hidden w-16 h-16">
                  <div className="absolute top-3 right-[-18px] bg-brand text-text-primary text-[9px] font-bold uppercase tracking-widest px-7 py-0.5 rotate-45">
                    Network
                  </div>
                </div>
              )}

              {/* Success overlay */}
              {successReqId === req.id && (
                <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-10 flex items-center justify-center rounded-[inherit]">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center mx-auto mb-2">
                      <CheckCircle size={22} className="text-success" />
                    </div>
                    <p className="text-sm font-semibold text-text-primary">Proposal Submitted!</p>
                    <p className="text-xs text-text-secondary mt-0.5">The client will be notified.</p>
                  </div>
                </div>
              )}

              <div className="p-5 flex flex-col flex-1">
                {/* Title & company */}
                <div className="mb-4">
                  <h3 className="text-base font-semibold text-text-primary mb-1">{req.title}</h3>
                  <div className="flex items-center gap-1.5 text-sm text-text-secondary">
                    <Building size={13} className={req.visibility === "anonymous" ? "text-callout" : "text-text-muted"} />
                    <span className={req.visibility === "anonymous" ? "text-callout italic text-xs" : "text-xs"}>
                      {req.clientCompany}
                    </span>
                    <span className="text-text-muted/50">·</span>
                    <span className="text-xs text-text-muted">
                      {format(new Date(req.createdAt), "MMM d, yyyy")}
                    </span>
                  </div>
                </div>

                {/* Meta row */}
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-text-secondary mb-4">
                  <span className="flex items-center gap-1">
                    <Users size={12} className="text-text-muted" />
                    {req.headcount ?? 1} slot{(req.headcount ?? 1) > 1 ? "s" : ""}
                  </span>
                  {req.startDate && (
                    <span className="flex items-center gap-1">
                      <Clock size={12} className="text-text-muted" />
                      Starts {format(new Date(req.startDate), "MMM yyyy")}
                    </span>
                  )}
                  <span className="flex items-center gap-1 capitalize">
                    <MapPin size={12} className="text-text-muted" />
                    {req.workMode === "both(offshore/onsite)" ? "Onsite / Offshore" : req.workMode}
                  </span>
                </div>

                {/* Skills */}
                {(req.skillsRequired || []).length > 0 && (
                  <div className="mb-4">
                    <p className="text-[10px] font-medium uppercase tracking-widest text-text-muted mb-1.5">
                      Required Skills
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(req.skillsRequired || []).map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 bg-bg-section border border-border rounded-md text-[11px] font-medium text-text-primary"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {req.description && (
                  <p className="text-xs text-text-secondary line-clamp-2 mb-4 flex-1">{req.description}</p>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
                  <div>
                    {req.maxBudget ? (
                      <div className="flex items-baseline gap-0.5">
                        <IndianRupee size={14} className="text-text-muted" />
                        <span className="text-base font-semibold text-text-primary">
                          {req.maxBudget.toLocaleString()}
                        </span>
                        <span className="text-xs text-text-muted ml-0.5">
                          /{(req.budgetRateType || "monthly").replace("ly", "").replace("dai", "day")}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-text-muted italic">Budget negotiable</span>
                    )}
                  </div>
                  <Button size="sm" className="gap-1.5" onClick={() => handlePropose(req.id, req.title)}>
                    <Briefcase size={14} /> Propose
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {proposingForReq && (
        <ProposeBenchModal
          requirementId={proposingForReq.id}
          requirementTitle={proposingForReq.title}
          onClose={() => setProposingForReq(null)}
          onSuccess={handleProposalSuccess}
        />
      )}
    </div>
  );
}
