"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { trpc } from "@/lib/trpc/client";
import {
    Briefcase,
    Search,
    Plus,
    Clock,
    IndianRupee,
    MapPin,
    CheckCircle2,
    XCircle,
    Eye,
    Loader2,
    Users,
    ChevronDown,
    ChevronUp,
    User,
    Star,
    ThumbsDown,
    ThumbsUp,
    MessageSquare,
    Network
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
        onSuccess: () => {
            utils.requirements.getMine.invalidate();
        },
    });

    const handleStatusChange = (id: number, status: "open" | "closed" | "fulfilled") => {
        updateStatus.mutate({ requirementId: id, status });
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-12">
                <Loader2 size={32} className="animate-spin text-primary" />
            </div>
        );
    }

    const filteredRequirements = requirements?.filter((req) => {
        if (statusFilter !== "all" && req.status !== statusFilter) return false;
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            return (
                req.title.toLowerCase().includes(query) ||
                (req.skillsRequired || []).some((skill) => skill.toLowerCase().includes(query))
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
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary tracking-tight">My Job Postings</h1>
                    <p className="text-sm text-text-secondary mt-1">
                        Manage your open requirements and track their fulfillment status.
                    </p>
                </div>
                <Link href="/dashboard/post-requirement">
                    <Button className="font-bold shadow-md">
                        <Plus size={16} className="mr-2" />
                        Post Requirement
                    </Button>
                </Link>
            </div>

            {/* Filters */}
            <Card className="p-4 bg-white shadow-sm border border-border rounded-2xl flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input
                        type="text"
                        placeholder="Search roles or skills..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-bg-main border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                </div>
                <div className="w-full md:w-64">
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
            </Card>

            {/* List */}
            {!filteredRequirements?.length ? (
                <Card className="flex flex-col items-center justify-center p-12 text-center bg-white border border-dashed shadow-sm">
                    <div className="w-16 h-16 bg-bg-main rounded-full flex items-center justify-center mb-4">
                        <Briefcase size={28} className="text-text-muted" />
                    </div>
                    <h3 className="text-lg font-bold text-text-primary mb-2">No requirements found</h3>
                    <p className="text-text-secondary mb-6 max-w-sm">
                        {searchQuery || statusFilter !== "all"
                            ? "No requirements match your current search criteria."
                            : "You haven't posted any requirements yet. Start by posting your first role to find matches."}
                    </p>
                    {(searchQuery || statusFilter !== "all") ? (
                        <Button variant="secondary" onClick={() => { setSearchQuery(""); setStatusFilter("all"); }}>
                            Clear Filters
                        </Button>
                    ) : (
                        <Link href="/dashboard/post-requirement">
                            <Button>Post Requirement</Button>
                        </Link>
                    )}
                </Card>
            ) : (
                <div className="flex flex-col gap-4">
                    {filteredRequirements.map((req) => {
                        const pCount = proposalCounts?.[req.id] || 0;
                        const isExpanded = expandedReqId === req.id;

                        return (
                            <div key={req.id} className="flex flex-col gap-0">
                                <Card className={`p-5 border-border shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden ${isExpanded ? 'rounded-b-none border-b-0' : ''}`}>
                                    {/* Highlight bar for open requirements */}
                                    {req.status === 'open' && (
                                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>
                                    )}

                                    <div className="flex flex-col lg:flex-row gap-6">
                                        <div className="flex-1">
                                            <div className="flex items-start justify-between mb-2">
                                                <h3 className="text-lg font-bold text-text-primary group-hover:text-primary transition-colors flex flex-wrap items-center gap-2">
                                                    {req.title}
                                                    {req.visibility === 'anonymous' && (
                                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded border border-amber-200">
                                                            <Eye size={10} /> Anonymous
                                                        </span>
                                                    )}
                                                    {req.visibility === 'network' && (
                                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded border border-indigo-200">
                                                            <Network size={10} /> Network only
                                                        </span>
                                                    )}
                                                    {pCount > 0 && (
                                                        <button
                                                            onClick={() => setExpandedReqId(isExpanded ? null : req.id)}
                                                            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20 hover:bg-primary/20 transition-colors cursor-pointer"
                                                        >
                                                            <User size={10} /> {pCount} proposal{pCount > 1 ? 's' : ''}
                                                            {isExpanded ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
                                                        </button>
                                                    )}
                                                </h3>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-text-secondary mb-4">
                                                <div className="flex items-center gap-1.5 font-medium">
                                                    <Users size={14} className="text-text-muted" />
                                                    {req.headcount} needed
                                                </div>
                                                {req.experienceMin !== null && req.experienceMax !== null && (
                                                    <div className="flex items-center gap-1.5">
                                                        <Briefcase size={14} className="text-text-muted" />
                                                        {req.experienceMin}-{req.experienceMax} yrs exp
                                                    </div>
                                                )}
                                                {req.targetLocation && (
                                                    <div className="flex items-center gap-1.5">
                                                        <MapPin size={14} className="text-text-muted" />
                                                        {req.targetLocation}
                                                    </div>
                                                )}
                                                {(req.startDate || req.endDate) && (
                                                    <div className="flex items-center gap-1.5">
                                                        <Clock size={14} className="text-text-muted" />
                                                        {req.startDate ? format(new Date(req.startDate), 'MMM d') : '?'} - {req.endDate ? format(new Date(req.endDate), 'MMM d') : '?'}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap gap-1.5">
                                                {(req.skillsRequired || []).slice(0, 5).map(skill => (
                                                    <span key={skill} className="px-2 py-0.5 bg-bg-main border border-border rounded-md text-[11px] font-bold text-text-primary">
                                                        {skill}
                                                    </span>
                                                ))}
                                                {(req.skillsRequired || []).length > 5 && (
                                                    <span className="px-2 py-0.5 bg-bg-main border border-border rounded-md text-[11px] font-bold text-text-muted">
                                                        +{(req.skillsRequired || []).length - 5} more
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="lg:w-64 flex flex-col items-start lg:items-end justify-between border-t lg:border-t-0 lg:border-l border-border pt-4 lg:pt-0 lg:pl-6 shrink-0 gap-4">
                                            <div className="w-full flex lg:flex-col items-center lg:items-end justify-between gap-2">
                                                <Badge variant={getStatusBadgeVariant(req.status)} className="capitalize px-3 py-1 font-bold text-xs">
                                                    {req.status}
                                                </Badge>
                                                <div className="text-right">
                                                    {req.maxBudget ? (
                                                        <>
                                                            <p className="text-lg font-black text-text-primary max-w-full overflow-hidden text-ellipsis flex items-center justify-end">
                                                                <IndianRupee size={16} className="text-text-muted mr-0.5" />
                                                                {req.maxBudget.toLocaleString()}
                                                            </p>
                                                            <p className="text-[10px] font-bold tracking-widest uppercase text-text-muted">
                                                                  per {(req.budgetRateType || 'monthly').replace('ly', '').replace('dai', 'day')}
                                                            </p>
                                                        </>
                                                    ) : (
                                                        <p className="text-sm font-medium text-text-muted italic">Budget negotiable</p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="w-full mt-auto">
                                                {req.status === 'open' ? (
                                                    <div className="grid grid-cols-2 gap-2">
                                                        <Button
                                                            variant="secondary"
                                                            size="sm"
                                                            onClick={() => handleStatusChange(req.id, "closed")}
                                                            disabled={updateStatus.isPending}
                                                            className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 font-bold"
                                                        >
                                                            <XCircle size={14} className="mr-1.5" /> Close
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            onClick={() => handleStatusChange(req.id, "fulfilled")}
                                                            disabled={updateStatus.isPending}
                                                            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
                                                        >
                                                            <CheckCircle2 size={14} className="mr-1.5" /> Fulfill
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <Button
                                                        variant="secondary"
                                                        size="sm"
                                                        onClick={() => handleStatusChange(req.id, "open")}
                                                        disabled={updateStatus.isPending}
                                                        className="w-full font-bold"
                                                    >
                                                        Reopen Role
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </Card>

                                {/* Expandable Proposals Panel */}
                                {isExpanded && (
                                    <ProposalPanel requirementId={req.id} requirementTitle={req.title} />
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

// --- Proposal Panel Sub-component ---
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
            <Card className="p-6 rounded-t-none border-border bg-bg-main/30">
                <div className="flex items-center justify-center py-4">
                    <Loader2 size={20} className="animate-spin text-primary mr-2" />
                    <span className="text-sm text-text-secondary">Loading proposals...</span>
                </div>
            </Card>
        );
    }

    if (!proposals?.length) {
        return (
            <Card className="p-6 rounded-t-none border-border bg-bg-main/30 text-center">
                <p className="text-sm text-text-muted">No proposals received yet.</p>
            </Card>
        );
    }

    return (
        <Card className="rounded-t-none border-border bg-bg-main/30 overflow-hidden">
            <div className="px-5 py-3 border-b border-border bg-white/50">
                <p className="text-xs font-bold uppercase tracking-widest text-text-muted">
                    {proposals.length} Proposal{proposals.length > 1 ? 's' : ''} Received
                </p>
            </div>
            <div className="divide-y divide-border">
                {proposals.map((p) => (
                    <div key={p.id} className="p-4 hover:bg-white/60 transition-colors">
                        <div className="flex flex-col sm:flex-row gap-4">
                            {/* Contractor Info */}
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1.5">
                                    <h4 className="text-sm font-bold text-text-primary">{p.contractorName}</h4>
                                    <Badge variant={getProposalStatusBadge(p.status)} className="text-[10px] capitalize px-2 py-0">
                                        {p.status}
                                    </Badge>
                                </div>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary mb-2">
                                    {p.contractorPrimarySkill && (
                                        <span className="flex items-center gap-1">
                                            <Briefcase size={11} className="text-text-muted" />
                                            {p.contractorPrimarySkill}
                                        </span>
                                    )}
                                    {p.contractorExperience && (
                                        <span>{p.contractorExperience} yrs exp</span>
                                    )}
                                    {p.contractorLocation && (
                                        <span className="flex items-center gap-1">
                                            <MapPin size={11} className="text-text-muted" />
                                            {p.contractorLocation}
                                        </span>
                                    )}
                                    {p.vendorCompany && (
                                        <span className="text-text-muted">via {p.vendorCompany}</span>
                                    )}
                                </div>

                                {/* Skills */}
                                {p.contractorSecondarySkills && p.contractorSecondarySkills.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mb-2">
                                        {p.contractorSecondarySkills.slice(0, 4).map((skill) => (
                                            <span key={skill} className="px-1.5 py-0.5 bg-white border border-border rounded text-[10px] font-medium text-text-secondary">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                {/* Cover Letter */}
                                {p.coverLetter && (
                                    <div className="mt-2 p-2.5 bg-white rounded-lg border border-border text-xs text-text-secondary leading-relaxed flex gap-2">
                                        <MessageSquare size={12} className="text-text-muted shrink-0 mt-0.5" />
                                        <span>{p.coverLetter}</span>
                                    </div>
                                )}
                            </div>

                            {/* Rate & Actions */}
                            <div className="sm:w-48 flex flex-col items-start sm:items-end justify-between gap-3 shrink-0">
                                {p.proposedRate ? (
                                    <div className="text-right">
                                        <p className="text-base font-black text-text-primary flex items-center gap-0.5">
                                            <IndianRupee size={14} className="text-text-muted" />
                                            {p.proposedRate.toLocaleString()}
                                        </p>
                                        <p className="text-[10px] font-bold tracking-widest uppercase text-text-muted">
                                              per {(p.proposedRateType || 'monthly').replace('ly', '').replace('dai', 'day')}
                                        </p>
                                    </div>
                                ) : (
                                    <span className="text-xs text-text-muted italic">Rate not specified</span>
                                )}

                                {p.status === 'pending' && (
                                    <div className="flex gap-1.5 w-full sm:justify-end">
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            onClick={() => handleAction(p.id, "rejected")}
                                            disabled={updateProposalStatus.isPending}
                                            className="text-[11px] px-2.5 py-1 h-auto border-red-200 text-red-600 hover:bg-red-50"
                                        >
                                            <ThumbsDown size={12} className="mr-1" /> Pass
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            onClick={() => handleAction(p.id, "shortlisted")}
                                            disabled={updateProposalStatus.isPending}
                                            className="text-[11px] px-2.5 py-1 h-auto border-amber-200 text-amber-600 hover:bg-amber-50"
                                        >
                                            <Star size={12} className="mr-1" /> Shortlist
                                        </Button>
                                        <Button
                                            size="sm"
                                            onClick={() => handleAction(p.id, "accepted")}
                                            disabled={updateProposalStatus.isPending}
                                            className="text-[11px] px-2.5 py-1 h-auto bg-emerald-500 hover:bg-emerald-600 text-white"
                                        >
                                            <ThumbsUp size={12} className="mr-1" /> Accept
                                        </Button>
                                    </div>
                                )}
                                {p.status === 'shortlisted' && (
                                    <div className="flex gap-1.5 w-full sm:justify-end">
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            onClick={() => handleAction(p.id, "rejected")}
                                            disabled={updateProposalStatus.isPending}
                                            className="text-[11px] px-2.5 py-1 h-auto border-red-200 text-red-600 hover:bg-red-50"
                                        >
                                            <ThumbsDown size={12} className="mr-1" /> Pass
                                        </Button>
                                        <Button
                                            size="sm"
                                            onClick={() => handleAction(p.id, "accepted")}
                                            disabled={updateProposalStatus.isPending}
                                            className="text-[11px] px-2.5 py-1 h-auto bg-emerald-500 hover:bg-emerald-600 text-white"
                                        >
                                            <ThumbsUp size={12} className="mr-1" /> Accept
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </Card>
    );
}
