"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { trpc } from "@/lib/trpc/client";
import {
  Briefcase, Search, Plus, Clock, IndianRupee, MapPin,
  CheckCircle2, XCircle, Eye, Loader2, Users, ChevronDown,
  ChevronUp, User, Star, ThumbsDown, ThumbsUp, MessageSquare, Network,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default function MyRequirementsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedReqId, setExpandedReqId] = useState<number | null>(null);

  const utils = trpc.useUtils();
  const { data: requirements, isLoading } = trpc.requirements.getMine.useQuery();
  const { data: proposalCounts } = trpc.proposals.getCountsForMine.useQuery();

  const updateStatus = trpc.requirements.updateStatus.useMutation({
    onSuccess: () => utils.requirements.getMine.invalidate(),
  });

  const handleStatusChange = (id: number, status: "open" | "closed" | "fulfilled") => {
    updateStatus.mutate({ requirementId: id, status });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 size={28} className="animate-spin text-primary" />
      </div>
    );
  }

  const filteredRequirements = requirements?.filter((req) => {
    if (statusFilter !== "all" && req.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        req.title.toLowerCase().includes(q) ||
        (req.skillsRequired || []).some((s) => s.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "open": return "available";
      case "fulfilled": return "completed";
      case "closed": return "cancelled";
      default: return "default";
    }
  };

  return (
    <div className="space-y-6 max-w-5xl pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end justify-between">
        <div>
          <p className="text-xs font-medium text-text-muted uppercase tracking-widest mb-1">Client</p>
          <h1 className="text-2xl font-semibold text-text-primary tracking-tight">My Job Postings</h1>
          <p className="text-sm text-text-secondary mt-1">Manage open requirements and track proposals</p>
        </div>
        <Link href="/dashboard/post-requirement">
          <Button className="gap-2 shrink-0">
            <Plus size={15} /> Post Requirement
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 p-4 bg-white border border-border rounded-2xl">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search roles or skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-bg-main border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>
        <div className="w-full md:w-48">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: "all", label: "All Statuses" },
              { value: "open", label: "Open" },
              { value: "fulfilled", label: "Fulfilled" },
              { value: "closed", label: "Closed" },
            ]}
          />
        </div>
      </div>

      {/* List */}
      {!filteredRequirements?.length ? (
        <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-border rounded-2xl">
          <div className="w-12 h-12 bg-bg-section rounded-2xl flex items-center justify-center mb-3 border border-border">
            <Briefcase size={20} className="text-text-muted" />
          </div>
          <h3 className="text-base font-semibold text-text-primary mb-1">No requirements found</h3>
          <p className="text-sm text-text-secondary mb-5 max-w-sm">
            {searchQuery || statusFilter !== "all"
              ? "No requirements match your current search criteria."
              : "Post your first role to start finding matching resources."}
          </p>
          {searchQuery || statusFilter !== "all" ? (
            <Button variant="secondary" onClick={() => { setSearchQuery(""); setStatusFilter("all"); }}>
              Clear Filters
            </Button>
          ) : (
            <Link href="/dashboard/post-requirement">
              <Button>Post Requirement</Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredRequirements.map((req) => {
            const pCount = proposalCounts?.[req.id] || 0;
            const isExpanded = expandedReqId === req.id;

            return (
              <div key={req.id}>
                <Card className={`border-border ${isExpanded ? "rounded-b-none border-b-0" : ""} relative overflow-hidden`}>
                  {req.status === "open" && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-l-[inherit]" />
                  )}

                  <div className="flex flex-col lg:flex-row gap-5">
                    <div className="flex-1 pl-2">
                      {/* Title row */}
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="text-base font-semibold text-text-primary">{req.title}</h3>
                        {req.visibility === "anonymous" && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-warning text-callout px-1.5 py-0.5 rounded border border-border">
                            <Eye size={10} /> Anonymous
                          </span>
                        )}
                        {req.visibility === "network" && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-info text-text-primary px-1.5 py-0.5 rounded border border-border">
                            <Network size={10} /> Network only
                          </span>
                        )}
                        {pCount > 0 && (
                          <button
                            onClick={() => setExpandedReqId(isExpanded ? null : req.id)}
                            className="inline-flex items-center gap-1 text-[10px] font-medium bg-bg-section text-text-secondary px-2 py-0.5 rounded-full border border-border hover:bg-border transition-colors"
                          >
                            <User size={10} /> {pCount} proposal{pCount > 1 ? "s" : ""}
                            {isExpanded ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
                          </button>
                        )}
                      </div>

                      {/* Meta */}
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-text-secondary mb-3">
                        <span className="flex items-center gap-1">
                          <Users size={12} className="text-text-muted" />
                          {req.headcount} needed
                        </span>
                        {req.experienceMin != null && req.experienceMax != null && (
                          <span className="flex items-center gap-1">
                            <Briefcase size={12} className="text-text-muted" />
                            {req.experienceMin}–{req.experienceMax} yrs
                          </span>
                        )}
                        {req.targetLocation && (
                          <span className="flex items-center gap-1">
                            <MapPin size={12} className="text-text-muted" />
                            {req.targetLocation}
                          </span>
                        )}
                        {(req.startDate || req.endDate) && (
                          <span className="flex items-center gap-1">
                            <Clock size={12} className="text-text-muted" />
                            {req.startDate ? format(new Date(req.startDate), "MMM d") : "?"}
                            {" – "}
                            {req.endDate ? format(new Date(req.endDate), "MMM d") : "?"}
                          </span>
                        )}
                      </div>

                      {/* Skills */}
                      <div className="flex flex-wrap gap-1.5">
                        {(req.skillsRequired || []).slice(0, 5).map((skill) => (
                          <span key={skill} className="px-2 py-0.5 bg-bg-section border border-border rounded-md text-[11px] font-medium text-text-primary">
                            {skill}
                          </span>
                        ))}
                        {(req.skillsRequired || []).length > 5 && (
                          <span className="px-2 py-0.5 bg-bg-section border border-border rounded-md text-[11px] text-text-muted">
                            +{(req.skillsRequired || []).length - 5} more
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right side */}
                    <div className="lg:w-56 flex flex-col items-start lg:items-end justify-between border-t lg:border-t-0 lg:border-l border-border pt-4 lg:pt-0 lg:pl-5 shrink-0 gap-3">
                      <div className="flex lg:flex-col items-center lg:items-end justify-between w-full gap-2">
                        <Badge variant={getStatusBadgeVariant(req.status) as any} className="capitalize">
                          {req.status}
                        </Badge>
                        <div className="text-right">
                          {req.maxBudget ? (
                            <>
                              <p className="text-base font-semibold text-text-primary flex items-center justify-end gap-0.5">
                                <IndianRupee size={14} className="text-text-muted" />
                                {req.maxBudget.toLocaleString()}
                              </p>
                              <p className="text-[10px] uppercase tracking-wider text-text-muted">
                                per {(req.budgetRateType || "monthly").replace("ly", "").replace("dai", "day")}
                              </p>
                            </>
                          ) : (
                            <p className="text-xs text-text-muted italic">Budget negotiable</p>
                          )}
                        </div>
                      </div>

                      <div className="w-full">
                        {req.status === "open" ? (
                          <div className="grid grid-cols-2 gap-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleStatusChange(req.id, "closed")}
                              disabled={updateStatus.isPending}
                              className="w-full"
                            >
                              <XCircle size={13} className="mr-1" /> Close
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleStatusChange(req.id, "fulfilled")}
                              disabled={updateStatus.isPending}
                              className="w-full"
                            >
                              <CheckCircle2 size={13} className="mr-1" /> Fulfill
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleStatusChange(req.id, "open")}
                            disabled={updateStatus.isPending}
                            className="w-full"
                          >
                            Reopen Role
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>

                {isExpanded && <ProposalPanel requirementId={req.id} requirementTitle={req.title} />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ProposalPanel({ requirementId, requirementTitle }: { requirementId: number; requirementTitle: string }) {
  const utils = trpc.useUtils();
  const { data: proposals, isLoading } = trpc.proposals.getByRequirement.useQuery({ requirementId });

  const updateProposalStatus = trpc.proposals.updateStatus.useMutation({
    onSuccess: () => {
      utils.proposals.getByRequirement.invalidate({ requirementId });
      utils.proposals.getCountsForMine.invalidate();
    },
  });

  const handleAction = (proposalId: number, status: "shortlisted" | "accepted" | "rejected") => {
    updateProposalStatus.mutate({ proposalId, status });
  };

  const getProposalStatusBadge = (status: string) => {
    switch (status) {
      case "pending": return "pending";
      case "shortlisted": return "assigned";
      case "accepted": return "confirmed";
      case "rejected": return "declined";
      default: return "default";
    }
  };

  if (isLoading) {
    return (
      <div className="px-6 py-5 rounded-b-2xl border border-t-0 border-border bg-bg-section/40 flex items-center gap-2">
        <Loader2 size={16} className="animate-spin text-primary" />
        <span className="text-sm text-text-secondary">Loading proposals...</span>
      </div>
    );
  }

  if (!proposals?.length) {
    return (
      <div className="px-6 py-5 rounded-b-2xl border border-t-0 border-border bg-bg-section/40 text-center">
        <p className="text-sm text-text-muted">No proposals received yet.</p>
      </div>
    );
  }

  return (
    <div className="rounded-b-2xl border border-t-0 border-border bg-bg-section/40 overflow-hidden">
      <div className="px-5 py-2.5 border-b border-border bg-white/60">
        <p className="text-xs font-medium uppercase tracking-widest text-text-muted">
          {proposals.length} Proposal{proposals.length > 1 ? "s" : ""} — {requirementTitle}
        </p>
      </div>
      <div className="divide-y divide-border">
        {proposals.map((p) => (
          <div key={p.id} className="p-4 hover:bg-white/60 transition-colors">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <h4 className="text-sm font-semibold text-text-primary">{p.contractorName}</h4>
                  <Badge variant={getProposalStatusBadge(p.status) as any} className="text-[10px] capitalize">
                    {p.status}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-text-secondary mb-2">
                  {p.contractorPrimarySkill && (
                    <span className="flex items-center gap-1">
                      <Briefcase size={11} className="text-text-muted" /> {p.contractorPrimarySkill}
                    </span>
                  )}
                  {p.contractorExperience && <span>{p.contractorExperience} yrs</span>}
                  {p.contractorLocation && (
                    <span className="flex items-center gap-1">
                      <MapPin size={11} className="text-text-muted" /> {p.contractorLocation}
                    </span>
                  )}
                  {p.vendorCompany && <span className="text-text-muted">via {p.vendorCompany}</span>}
                </div>
                {p.contractorSecondarySkills && p.contractorSecondarySkills.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {p.contractorSecondarySkills.slice(0, 4).map((skill) => (
                      <span key={skill} className="px-1.5 py-0.5 bg-white border border-border rounded text-[10px] text-text-secondary">
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
                {p.coverLetter && (
                  <div className="mt-2 p-2.5 bg-white rounded-lg border border-border text-xs text-text-secondary flex gap-2">
                    <MessageSquare size={12} className="text-text-muted shrink-0 mt-0.5" />
                    <span>{p.coverLetter}</span>
                  </div>
                )}
              </div>

              <div className="sm:w-44 flex flex-col items-start sm:items-end justify-between gap-3 shrink-0">
                {p.proposedRate ? (
                  <div className="text-right">
                    <p className="text-sm font-semibold text-text-primary flex items-center gap-0.5">
                      <IndianRupee size={13} className="text-text-muted" />
                      {p.proposedRate.toLocaleString()}
                    </p>
                    <p className="text-[10px] uppercase tracking-wider text-text-muted">
                      per {(p.proposedRateType || "monthly").replace("ly", "").replace("dai", "day")}
                    </p>
                  </div>
                ) : (
                  <span className="text-xs text-text-muted italic">Rate not specified</span>
                )}

                {(p.status === "pending" || p.status === "shortlisted") && (
                  <div className="flex gap-1.5 w-full sm:justify-end">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleAction(p.id, "rejected")}
                      disabled={updateProposalStatus.isPending}
                      className="text-[11px] px-2.5 h-7"
                    >
                      <ThumbsDown size={11} className="mr-1" /> Pass
                    </Button>
                    {p.status === "pending" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleAction(p.id, "shortlisted")}
                        disabled={updateProposalStatus.isPending}
                        className="text-[11px] px-2.5 h-7"
                      >
                        <Star size={11} className="mr-1" /> Shortlist
                      </Button>
                    )}
                    <Button
                      size="sm"
                      onClick={() => handleAction(p.id, "accepted")}
                      disabled={updateProposalStatus.isPending}
                      className="text-[11px] px-2.5 h-7"
                    >
                      <ThumbsUp size={11} className="mr-1" /> Accept
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
