"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { trpc } from "@/lib/trpc/client";
import {
    Compass,
    Search,
    Clock,
    IndianRupee,
    MapPin,
    Building,
    Eye,
    Loader2,
    Users,
    Briefcase,
    CheckCircle
} from "lucide-react";
import { format } from "date-fns";
import { ProposeBenchModal } from "@/components/modals/ProposeBenchModal";
import { SKILLS, LOCATIONS } from "@/constants";
import { EmptyState } from "@/components/ui/empty-state";

export default function OpportunitiesPage() {
    const [filters, setFilters] = useState({
        skill: "",
        workMode: "",
        location: "",
    });

    const [debouncedSkill, setDebouncedSkill] = useState("");
    const [proposingForReq, setProposingForReq] = useState<{ id: number; title: string } | null>(null);
    const [successReqId, setSuccessReqId] = useState<number | null>(null);

    // Simple debounce for search
    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFilters((prev) => ({ ...prev, skill: e.target.value }));
        setTimeout(() => setDebouncedSkill(e.target.value), 300);
    };

    const { data: requirements, isLoading } = trpc.requirements.getAll.useQuery({
        skill: debouncedSkill || undefined,
        workMode: filters.workMode === "all" ? undefined : filters.workMode || undefined,
        location: filters.location || undefined,
    });

    const handlePropose = (id: number, title: string) => {
        setProposingForReq({ id, title });
    };

    const handleProposalSuccess = () => {
        const reqId = proposingForReq?.id;
        setProposingForReq(null);
        if (reqId) {
            setSuccessReqId(reqId);
            setTimeout(() => setSuccessReqId(null), 3000);
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-text-primary tracking-tight">Job Board</h1>
                <p className="text-sm text-text-secondary mt-1">
                    Browse active requirements from clients and propose your bench resources.
                </p>
            </div>

            {/* Filters */}
            <Card className="p-4 bg-white shadow-sm border border-border rounded-2xl flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Select
                        value={filters.skill}
                        onChange={(e) => {
                            setFilters(prev => ({ ...prev, skill: e.target.value }));
                            setDebouncedSkill(e.target.value);
                        }}
                        options={[
                            { value: "", label: "All Skills" },
                            ...SKILLS.map(s => ({ value: s, label: s }))
                        ]}
                    />
                </div>
                <div className="w-full md:w-48">
                    <Select
                        value={filters.workMode}
                        onChange={(e) => setFilters(prev => ({ ...prev, workMode: e.target.value }))}
                        options={[
                            { value: "all", label: "All Work Modes" },
                            { value: "offshore", label: "Offshore" },
                            { value: "onsite", label: "Onsite" },
                            { value: "open", label: "Open/Flexible" },
                        ]}
                    />
                </div>
                <div className="w-full md:w-48 relative">
                    <Select
                        value={filters.location}
                        onChange={(e) => setFilters((prev) => ({ ...prev, location: e.target.value }))}
                        options={[
                            { value: "", label: "Any Location" },
                            ...LOCATIONS.map(l => ({ value: l, label: l }))
                        ]}
                    />
                </div>
            </Card>

            {/* List */}
            {isLoading ? (
                <div className="flex items-center justify-center p-12">
                    <Loader2 size={32} className="animate-spin text-primary" />
                </div>
            ) : !requirements?.length ? (
                <EmptyState
                    title="No opportunities found"
                    description="There are no active requirements matching your current filters. Try adjusting your search criteria."
                    imageSrc="/illustrations/empty-opportunities.png"
                    primaryAction={{
                        label: "Update Your Bench",
                        onClick: () => window.location.href = '/dashboard/bench',
                    }}
                    secondaryAction={
                        (filters.skill || filters.workMode !== "all" || filters.location) ? {
                            label: "Clear Filters",
                            onClick: () => { setFilters({ skill: "", workMode: "all", location: "" }); setDebouncedSkill(""); }
                        } : undefined
                    }
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {requirements.map((req) => {
                        return (
                        <Card key={req.id} className="p-5 border-border shadow-sm hover:shadow-md transition-shadow group flex flex-col h-full relative overflow-hidden">
                            {req.visibility === 'targeted' && (
                                <div className="absolute top-0 right-0">
                                    <div className="bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest px-8 py-1 pb-1.5 shadow-sm transform translate-x-6 translate-y-2 rotate-45 flex justify-center w-32">
                                        Invited
                                    </div>
                                </div>
                            )}
                            {req.visibility === 'network' && (
                                <div className="absolute top-0 right-0">
                                    <div className="bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest px-8 py-1 pb-1.5 shadow-sm transform translate-x-6 translate-y-2 rotate-45 flex justify-center w-32">
                                        Network
                                    </div>
                                </div>
                            )}

                            {/* Success Toast */}
                            {successReqId === req.id && (
                                <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-10 flex items-center justify-center rounded-2xl animate-in fade-in duration-200">
                                    <div className="text-center">
                                        <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-2">
                                            <CheckCircle size={24} className="text-emerald-500" />
                                        </div>
                                        <p className="text-sm font-bold text-emerald-700">Proposal Submitted!</p>
                                        <p className="text-xs text-text-secondary mt-1">The client will be notified.</p>
                                    </div>
                                </div>
                            )}

                            {/* Header */}
                            <div className="flex items-start justify-between mb-4 relative z-20">
                                <div className="flex-1 pr-12">
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <h3 className="text-lg font-black text-text-primary group-hover:text-primary transition-colors">
                                            {req.title}
                                        </h3>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                                        <Building size={14} className={req.visibility === 'anonymous' ? 'text-amber-500' : 'text-text-muted'} />
                                        <span className={req.visibility === 'anonymous' ? 'text-amber-700 italic font-medium' : 'font-medium text-text-primary'}>
                                            {req.clientCompany}
                                        </span>
                                        <span className="text-text-muted">•</span>
                                        <span className="text-text-muted text-xs">Posted {format(new Date(req.createdAt), 'MMM d, yyyy')}</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="relative flex-1 flex flex-col">
                                {/* Tags & Meta */}
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-text-secondary mb-5">
                                    <div className="flex items-center gap-1.5 font-bold">
                                    <Users size={14} className="text-text-muted" />
                                    {req.headcount ?? 1} slot{(req.headcount ?? 1) > 1 ? 's' : ''}
                                </div>
                                {req.startDate && (
                                    <div className="flex items-center gap-1.5 font-bold">
                                        <Clock size={14} className="text-text-muted" />
                                        Starts {format(new Date(req.startDate), 'MMM yyyy')}
                                    </div>
                                )}
                                <div className="flex items-center gap-1.5 font-bold capitalize">
                                    <MapPin size={14} className="text-text-muted" />
                                    {req.workMode === 'both(offshore/onsite)' ? 'Both (Onsite/Offshore)' : req.workMode}
                                </div>
                            </div>

                            {/* Skills */}
                            <div className="mb-6">
                                <p className="text-[10px] font-black uppercase tracking-widest text-text-muted mb-2">Required Skills</p>
                                <div className="flex flex-wrap gap-1.5">
                                    {(req.skillsRequired || []).map((skill) => (
                                        <span key={skill} className="px-2 py-0.5 bg-bg-main border border-border rounded-md text-[11px] font-bold text-text-primary">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Description preview */}
                            {req.description && (
                                <div className="mb-6 line-clamp-2 text-sm text-text-secondary leading-relaxed pt-4 border-t border-border mt-auto">
                                    {req.description}
                                </div>
                            )}

                                    {/* Footer */}
                                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
                                        <div>
                                            {req.maxBudget ? (
                                                <div className="flex items-baseline gap-1">
                                                    <IndianRupee size={16} className="text-text-muted" />
                                                    <span className="text-lg font-black text-text-primary">{req.maxBudget.toLocaleString()}</span>
                                                    <span className="text-[10px] font-bold tracking-widest uppercase text-text-muted">
                                                          /{(req.budgetRateType || 'monthly').replace('ly', '').replace('dai', 'day')}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="text-sm font-bold text-text-muted italic">Budget negotiable</span>
                                            )}
                                        </div>
                                        <Button
                                            className="font-bold shadow-sm"
                                            onClick={() => handlePropose(req.id, req.title)}
                                        >
                                            <Briefcase size={16} className="mr-2" /> Propose Bench
                                        </Button>
                                    </div>
                            </div>
                        </Card>
                    );
                })}
                </div>
            )}

            {/* Propose Bench Modal */}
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
