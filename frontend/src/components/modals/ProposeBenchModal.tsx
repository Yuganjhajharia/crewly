"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc/client";
import {
    X, Loader2, Check, User, Briefcase,
    IndianRupee, MapPin, FileText, Send,
    AlertCircle
} from "lucide-react";

interface ProposeBenchModalProps {
    requirementId: number;
    requirementTitle: string;
    onClose: () => void;
    onSuccess: () => void;
}

export function ProposeBenchModal({ requirementId, requirementTitle, onClose, onSuccess }: ProposeBenchModalProps) {
    const [selectedContractorId, setSelectedContractorId] = useState<number | null>(null);
    const [proposedRate, setProposedRate] = useState("");
    const [proposedRateType, setProposedRateType] = useState("monthly");
    const [coverLetter, setCoverLetter] = useState("");
    const [error, setError] = useState("");

    const { data: myBench, isLoading: benchLoading } = trpc.contractors.getMine.useQuery();

    const submitProposal = trpc.proposals.create.useMutation({
        onSuccess: () => {
            onSuccess();
        },
        onError: (err) => {
            setError(err.message || "Failed to submit proposal");
        },
    });

    const selectedContractor = myBench?.find(c => c.id === selectedContractorId);

    const handleSubmit = () => {
        setError("");
        if (!selectedContractorId) {
            setError("Please Select a resource from your bench");
            return;
        }

        submitProposal.mutate({
            requirementId,
            contractorId: selectedContractorId,
            proposedRate: proposedRate ? parseInt(proposedRate) : undefined,
            proposedRateType: proposedRateType as "hourly" | "daily" | "monthly" | undefined,
            coverLetter: coverLetter || undefined,
        });
    };

    return (
        <div className="fixed inset-0 z-[999] flex items-center justify-center">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>

            {/* Modal */}
            <div className="relative w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto bg-white rounded-3xl shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-border px-6 py-4 rounded-t-3xl z-10">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-text-primary">Propose a Resource</h2>
                            <p className="text-sm text-text-secondary mt-0.5">
                                for <span className="font-semibold text-primary">{requirementTitle}</span>
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-8 h-8 rounded-full flex items-center justify-center bg-bg-main hover:bg-border transition-colors"
                        >
                            <X size={16} />
                        </button>
                    </div>
                </div>

                <div className="p-6 space-y-6">
                    {/* Error Banner */}
                    {error && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium flex items-center gap-2">
                            <AlertCircle size={16} className="shrink-0" />
                            {error}
                            <button onClick={() => setError("")} className="ml-auto">
                                <X size={14} className="text-red-500/60 hover:text-red-600" />
                            </button>
                        </div>
                    )}

                    {/* Step 1: Select Resource */}
                    <div>
                        <label className="block text-sm font-bold text-text-primary mb-3">
                            1. Select from your Bench <span className="text-red-500">*</span>
                        </label>

                        {benchLoading ? (
                            <div className="flex items-center justify-center py-8 bg-bg-main rounded-2xl border border-border">
                                <Loader2 size={24} className="animate-spin text-primary" />
                                <span className="ml-2 text-sm text-text-secondary">Loading your bench...</span>
                            </div>
                        ) : !myBench?.length ? (
                            <div className="text-center py-8 bg-bg-main rounded-2xl border border-dashed border-border">
                                <User size={28} className="text-text-muted mx-auto mb-2" />
                                <p className="text-sm text-text-secondary font-medium">No contractors on your bench yet.</p>
                                <p className="text-xs text-text-muted mt-1">add resources first before making proposals.</p>
                            </div>
                        ) : (
                            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                                {myBench.map((contractor) => {
                                    const isSelected = selectedContractorId === contractor.id;
                                    return (
                                        <div
                                            key={contractor.id}
                                            onClick={() => setSelectedContractorId(contractor.id)}
                                            className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all duration-200 ${isSelected
                                                    ? "border-primary bg-primary/5 shadow-sm ring-2 ring-primary/20"
                                                    : "border-border bg-white hover:border-primary/30 hover:bg-bg-main"
                                                }`}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h4 className="text-sm font-bold text-text-primary">{contractor.name}</h4>
                                                        <Badge variant="default" className="text-[10px] px-1.5 py-0">
                                                            {contractor.trade}
                                                        </Badge>
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary">
                                                        <span className="flex items-center gap-1">
                                                            <Briefcase size={11} className="text-text-muted" />
                                                            {contractor.primarySkill}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <MapPin size={11} className="text-text-muted" />
                                                            {contractor.location}
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <IndianRupee size={11} className="text-text-muted" />
                                                            {contractor.rateAmount?.toLocaleString()}/{contractor.rateType === "monthly" ? "mo" : contractor.rateType === "daily" ? "day" : "hr"}
                                                        </span>
                                                    </div>
                                                    {contractor.secondarySkills && contractor.secondarySkills.length > 0 && (
                                                        <div className="flex flex-wrap gap-1 mt-2">
                                                            {contractor.secondarySkills.slice(0, 4).map((skill) => (
                                                                <span key={skill} className="px-1.5 py-0.5 bg-bg-main border border-border rounded text-[10px] font-medium text-text-secondary">
                                                                    {skill}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all ${isSelected
                                                        ? "bg-primary border-primary"
                                                        : "border-border bg-white"
                                                    }`}>
                                                    {isSelected && <Check size={12} className="text-white" />}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Step 2: Proposed Rate (Optional) */}
                    <div>
                        <label className="block text-sm font-bold text-text-primary mb-3">
                            2. Your Proposed Rate <span className="text-text-muted font-normal text-xs">(optional)</span>
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <Input
                                type="number"
                                min="0"
                                placeholder={selectedContractor ? `Current: ₹${selectedContractor.rateAmount?.toLocaleString()}` : "e.g. 5000"}
                                value={proposedRate}
                                onChange={(e) => setProposedRate(e.target.value)}
                            />
                            <Select
                                value={proposedRateType}
                                onChange={(e) => setProposedRateType(e.target.value)}
                                options={[
                                    { value: "monthly", label: "Per Month" },
                                    { value: "daily", label: "Per Day" },
                                    { value: "hourly", label: "Per Hour" },
                                ]}
                            />
                        </div>
                    </div>

                    {/* Step 3: Cover Note (Optional) */}
                    <div>
                        <label className="block text-sm font-bold text-text-primary mb-3">
                            3. Cover Note <span className="text-text-muted font-normal text-xs">(optional)</span>
                        </label>
                        <Textarea
                            placeholder="Why is this contractor a great fit for this role? Highlight relevant experience, certifications, etc."
                            rows={3}
                            value={coverLetter}
                            onChange={(e) => setCoverLetter(e.target.value)}
                        />
                    </div>
                </div>

                {/* Footer */}
                <div className="sticky bottom-0 bg-white border-t border-border px-6 py-4 rounded-b-3xl flex items-center justify-between">
                    <Button variant="secondary" onClick={onClose} disabled={submitProposal.isPending}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={!selectedContractorId || submitProposal.isPending || !myBench?.length}
                        className="font-bold shadow-md"
                    >
                        {submitProposal.isPending ? (
                            <><Loader2 size={16} className="animate-spin mr-2" /> Submitting...</>
                        ) : (
                            <><Send size={16} className="mr-2" /> Submit Proposal</>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}
