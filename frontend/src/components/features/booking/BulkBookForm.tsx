"use client";

import { useAuth } from "@/store/AuthContext";
import { trpc } from "@/lib/trpc/client";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  CheckCircle2,
  Building2,
  MapPin,
  Briefcase,
  Users,
  ArrowLeft,
  Send,
  AlertCircle,
  Star,
  DollarSign,
  Sparkles,
  Clock,
  UserPlus,
  Calendar,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

function getDuration(start: string, end: string): string | null {
  if (!start || !end) return null;
  const days = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86400000);
  if (days <= 0) return null;
  if (days < 7) return `${days} day${days !== 1 ? "s" : ""}`;
  const weeks = Math.round(days / 7);
  if (weeks < 5) return `${weeks} week${weeks !== 1 ? "s" : ""}`;
  const months = Math.round(days / 30);
  return `${months} month${months !== 1 ? "s" : ""}`;
}

export function BulkBookForm() {
  const { user, isLoading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [contractorIds, setContractorIds] = useState<number[]>([]);
  const [jobTitle, setJobTitle] = useState("");
  const [projectScope, setProjectScope] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successCount, setSuccessCount] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const idsParam = searchParams.get("ids");
    if (idsParam) {
      const ids = idsParam
        .split(",")
        .map((id) => parseInt(id, 10))
        .filter((id) => !isNaN(id));
      setContractorIds(ids);
    }
  }, [searchParams]);

  const { data: allContractors = [], isLoading: contractorsLoading } =
    trpc.contractors.getAll.useQuery(undefined, { enabled: contractorIds.length > 0 });

  const selectedContractors = allContractors.filter((c) => contractorIds.includes(c.id));
  const requestBooking = trpc.bookings.requestBooking.useMutation();
  const duration = getDuration(startDate, endDate);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");

    if (!jobTitle.trim()) return setErrorMessage("Project title is required.");
    if (!projectScope.trim()) return setErrorMessage("Scope of work is required.");
    if (!startDate) return setErrorMessage("Start date is required.");
    if (!endDate) return setErrorMessage("End date is required.");
    if (new Date(startDate) >= new Date(endDate))
      return setErrorMessage("Start date must be before end date.");

    setIsSubmitting(true);
    try {
      const results = await Promise.all(
        selectedContractors.map((c) =>
          requestBooking.mutateAsync({
            contractorId: c.id,
            jobTitle: jobTitle.trim(),
            projectScope: projectScope.trim(),
            startDate,
            endDate,
          })
        )
      );
      const count = results.filter((r) => r !== null).length;
      setSuccessCount(count);
      setJobTitle("");
      setProjectScope("");
      setStartDate("");
      setEndDate("");
      setTimeout(() => router.push("/dashboard/my-requests"), 2500);
    } catch (error: any) {
      if (error?.data?.code === "CONFLICT" || error?.message?.includes("unavailable")) {
        setErrorMessage("One or more contractors are currently unavailable.");
      } else if (error?.message?.includes("own contractor")) {
        setErrorMessage(
          "You cannot book your own contractors. Please unselect any you manage."
        );
      } else {
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to send booking requests."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || contractorsLoading) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-text-secondary font-medium">Loading bulk booking...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Card className="text-center py-12 px-8 shadow-2xl">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Building2 className="w-8 h-8 text-red-500" />
            </div>
            <h1 className="text-2xl font-bold mb-3 text-text-primary">Sign In Required</h1>
            <p className="mb-8 text-text-secondary">
              Please log in as a client to submit bulk booking requests.
            </p>
            <Button
              className="w-full h-12 font-bold rounded-xl"
              onClick={() => router.push("/login")}
            >
              Sign In to Continue
            </Button>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (contractorIds.length === 0) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Card className="text-center py-12 px-8 shadow-2xl">
            <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Users className="w-8 h-8 text-orange-500" />
            </div>
            <h1 className="text-2xl font-bold mb-3 text-text-primary">No Resources Selected</h1>
            <p className="mb-8 text-text-secondary">
              Select contractors from the marketplace to assemble your team.
            </p>
            <Button
              className="w-full h-12 font-bold rounded-xl"
              onClick={() => router.push("/browse")}
            >
              Browse Resources
            </Button>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (successCount !== null) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <Card className="text-center py-12 px-8 border-none shadow-[0_20px_50px_rgba(0,0,0,0.1)] bg-white overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-success/5 to-transparent pointer-events-none" />
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <CheckCircle2 size={40} className="text-success" />
            </motion.div>
            <h2 className="text-3xl font-black text-text-primary mb-3 tracking-tight">
              Requests Sent!
            </h2>
            <p className="text-text-secondary mb-6 text-base leading-relaxed">
              Successfully dispatched booking requests to{" "}
              <span className="font-bold text-text-primary">
                {successCount} contractor{successCount !== 1 ? "s" : ""}
              </span>
              .
            </p>
            <div className="flex items-center gap-3 w-full bg-bg-section p-4 rounded-xl mb-6">
              <Loader2 className="w-5 h-5 animate-spin text-text-muted shrink-0" />
              <p className="text-sm text-text-secondary">Redirecting to your dashboard...</p>
            </div>
            <Button
              className="w-full h-12 font-bold rounded-xl"
              onClick={() => router.push("/dashboard/my-requests")}
            >
              Go to My Requests
            </Button>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-20">
      <div className="h-48 w-full bg-gradient-to-r from-primary/10 via-primary/5 to-transparent absolute top-0 left-0 pointer-events-none border-b border-border/50" />

      <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 py-10 relative z-10">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm font-bold text-text-secondary hover:text-primary mb-8 transition-colors group bg-white/50 px-4 py-2 rounded-full border border-border shadow-sm backdrop-blur-sm hover:bg-white"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Back to Browse
        </button>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 lg:gap-12">
          {/* Main Form */}
          <div className="xl:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest">
                  <Sparkles size={14} /> Team Request
                </div>
                <h1 className="text-4xl md:text-5xl font-black text-text-primary mb-3 tracking-tighter">
                  Bulk Engagement
                </h1>
                <p className="text-text-secondary text-lg">
                  Deploy a team of{" "}
                  <span className="font-bold text-text-primary">
                    {selectedContractors.length} professional
                    {selectedContractors.length !== 1 ? "s" : ""}
                  </span>{" "}
                  on a single engagement.
                </p>
              </div>

              <Card className="overflow-hidden border border-border/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white/80 backdrop-blur-xl">
                <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
                  <AnimatePresence mode="wait">
                    {errorMessage && (
                      <motion.div
                        key="error"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-red-50 border border-red-200 text-red-700 text-sm px-5 py-4 rounded-xl flex items-start gap-3 overflow-hidden"
                      >
                        <AlertCircle size={18} className="shrink-0 mt-0.5" />
                        <div>
                          <strong className="block font-bold">Error</strong>
                          {errorMessage}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Section 1: Project Details */}
                  <div className="space-y-5">
                    <div>
                      <h3 className="text-lg font-bold text-text-primary mb-1 flex items-center gap-2">
                        <Briefcase size={18} className="text-primary" /> Project Details
                      </h3>
                      <p className="text-sm text-text-secondary mb-5">
                        What will this team be working on?
                      </p>
                    </div>
                    <Input
                      label="Project / Assignment Title"
                      placeholder="e.g. Core Infrastructure Migration Team"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      required
                      className="h-12 bg-bg-main/50"
                    />
                    <Textarea
                      label="Scope of Work & Deliverables"
                      placeholder="Describe the project goals, responsibilities, tech stack, and expected outcomes for the team..."
                      value={projectScope}
                      onChange={(e) => setProjectScope(e.target.value)}
                      required
                      rows={7}
                      className="bg-bg-main/50 resize-none"
                    />
                  </div>

                  {/* Section 2: Schedule */}
                  <div className="pt-6 border-t border-border/50 space-y-5">
                    <div>
                      <h3 className="text-lg font-bold text-text-primary mb-1 flex items-center gap-2">
                        <Clock size={18} className="text-primary" /> Schedule
                      </h3>
                      <p className="text-sm text-text-secondary mb-5">
                        When will the team be deployed?
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <Input
                        label="Commencement Date"
                        type="date"
                        max="9999-12-31"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        required
                        className="h-12 bg-bg-main/50"
                      />
                      <Input
                        label="Target Completion Date"
                        type="date"
                        max="9999-12-31"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        required
                        className="h-12 bg-bg-main/50"
                      />
                    </div>
                    <AnimatePresence>
                      {duration && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          className="flex items-center gap-3 bg-primary/5 border border-primary/20 rounded-xl px-4 py-3"
                        >
                          <Calendar size={16} className="text-primary shrink-0" />
                          <span className="text-sm font-semibold text-primary">
                            Engagement duration:{" "}
                            <span className="font-black">{duration}</span>
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Submit */}
                  <div className="pt-6 border-t border-border">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto h-14 px-8 text-lg font-bold gap-3 shadow-xl hover:shadow-primary/25 hover:scale-[1.02] transition-all rounded-xl relative overflow-hidden group"
                    >
                      <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                      {isSubmitting ? (
                        <span className="flex items-center gap-2 relative z-10">
                          <Loader2 size={20} className="animate-spin" /> Dispatching Requests...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2 relative z-10">
                          Send to {selectedContractors.length} Contractor
                          {selectedContractors.length !== 1 ? "s" : ""} <Send size={18} />
                        </span>
                      )}
                    </Button>
                    <p className="text-xs text-text-muted mt-4">
                      By submitting, you agree to Crewly's Terms of Service and Privacy Policy.
                    </p>
                  </div>
                </form>
              </Card>
            </motion.div>
          </div>

          {/* Roster Sidebar */}
          <div className="xl:col-span-5">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="sticky top-28">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="font-black text-text-primary text-lg">Selected Team</h3>
                    <p className="text-sm text-text-secondary mt-0.5">
                      {selectedContractors.length} resource
                      {selectedContractors.length !== 1 ? "s" : ""} ready to deploy
                    </p>
                  </div>
                  <Badge
                    variant="default"
                    className="bg-primary/10 text-primary font-bold px-3 py-1.5 text-sm border border-primary/20"
                  >
                    {selectedContractors.length} members
                  </Badge>
                </div>

                <div className="space-y-3 overflow-y-auto max-h-[560px] pr-1 pb-2">
                  {selectedContractors.map((contractor, i) => (
                    <motion.div
                      key={contractor.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + i * 0.06 }}
                    >
                      <Card className="p-4 border border-border/60 shadow-sm hover:border-primary/25 hover:shadow-md transition-all bg-white/80 backdrop-blur-sm">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary/10 to-blue-500/10 border border-primary/20 rounded-xl flex items-center justify-center shrink-0">
                            <span className="text-sm font-black text-primary">
                              {contractor.name
                                .split(" ")
                                .map((n: string) => n[0])
                                .join("")
                                .slice(0, 2)}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-bold text-text-primary text-sm truncate">
                                {contractor.name}
                              </p>
                              <Badge
                                variant="default"
                                className="text-[9px] uppercase font-bold px-1.5 py-0 h-4 shrink-0 bg-bg-section text-text-secondary border border-border/50"
                              >
                                {contractor.trade}
                              </Badge>
                            </div>
                            {contractor.primarySkill && (
                              <p className="text-xs text-text-muted truncate mt-0.5">
                                {contractor.primarySkill}
                              </p>
                            )}
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
                              <span className="text-xs font-bold text-success flex items-center gap-1">
                                <DollarSign size={10} />
                                {formatCurrency(contractor.rateAmount ?? 0)}/
                                {contractor.rateType === "Hourly"
                                  ? "hr"
                                  : contractor.rateType === "Monthly"
                                  ? "mo"
                                  : "day"}
                              </span>
                              {contractor.location && (
                                <span className="text-xs text-text-muted flex items-center gap-1">
                                  <MapPin size={10} />
                                  {contractor.location}
                                </span>
                              )}
                              {contractor.experienceYears != null && (
                                <span className="text-xs text-text-muted flex items-center gap-1">
                                  <Star size={10} />
                                  {contractor.experienceYears}yr
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  ))}

                  <button
                    type="button"
                    onClick={() => router.push("/browse")}
                    className="w-full mt-1 h-11 border-2 border-dashed border-border rounded-xl text-sm font-semibold text-text-muted hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2"
                  >
                    <UserPlus size={15} /> Add More Resources
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
