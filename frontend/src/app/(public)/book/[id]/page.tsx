"use client";

import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState, Suspense } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { trpc } from "@/lib/trpc/client";
import { useAuth } from "@/store/AuthContext";
import { formatCurrency, formatDate } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Send,
  MapPin,
  CheckCircle,
  Loader2,
  LogIn,
  FileText,
  Briefcase,
  Clock,
  Sparkles,
  ChevronDown,
  Building2,
  AlertCircle
} from "lucide-react";
import { ResumeViewer } from "@/components/modals/ResumeViewer";

function BookingPageContent() {
  const router = useRouter();
  const params = useParams();
  const pathname = usePathname();
  const basePath = pathname.startsWith("/dashboard") ? "/dashboard" : "";
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();
  const contractorId = parseInt(params.id as string);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [viewingResume, setViewingResume] = useState(false);

  const { data: contractor, isLoading: loadingContractor } =
    trpc.contractors.getById.useQuery(
      { id: contractorId },
      { enabled: !isNaN(contractorId) }
    );

  const [formData, setFormData] = useState({
    jobTitle: "",
    projectScope: "",
    startDate: "",
    endDate: "",
    negotiatedRate: "",
    negotiationNote: "",
  });

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  const [proposeRate, setProposeRate] = useState(false);

  const requestBooking = trpc.bookings.requestBooking.useMutation({
    onSuccess: () => {
      setSubmitted(true);
    },
    onError: (err) => {
      if (err.data?.code === 'FORBIDDEN' && err.message?.includes('own contractor')) {
        setError("You cannot book your own contractor. You're already managing this resource's availability.");
      } else if (err.data?.code === 'CONFLICT') {
        setError("This contractor is currently unavailable");
      } else {
        setError(err.message || "Failed to submit booking request");
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.startDate || !formData.endDate) {
      setError("Please select both start and end dates");
      return;
    }

    const selectedRateType = (searchParams?.get("rateType") || contractor?.rateType || "daily") as "hourly" | "daily" | "monthly";
    const getRateValue = (type: string) => {
      if (!contractor) return 0;
      if (type === 'hourly') return contractor.hourlyRate || ((contractor.rateType || 'hourly') === 'hourly' ? (contractor.rateAmount || 0) : ((contractor.rateType || 'daily') === 'daily' ? (contractor.rateAmount || 0) / 8 : (contractor.rateAmount || 0) / 160));
      if (type === 'monthly') return contractor.monthlyRate || ((contractor.rateType || 'monthly') === 'monthly' ? (contractor.rateAmount || 0) : ((contractor.rateType || 'daily') === 'daily' ? (contractor.rateAmount || 0) * 20 : (contractor.rateAmount || 0) * 160));
      return contractor.dailyRate || ((contractor.rateType || 'daily') === 'daily' ? (contractor.rateAmount || 0) : ((contractor.rateType || 'hourly') === 'hourly' ? (contractor.rateAmount || 0) * 8 : (contractor.rateAmount || 0) / 20));
    };

    requestBooking.mutate({
      contractorId,
      jobTitle: formData.jobTitle,
      projectScope: formData.projectScope,
      startDate: formData.startDate,
      endDate: formData.endDate,
      negotiatedRate: proposeRate && formData.negotiatedRate ? parseInt(formData.negotiatedRate) : getRateValue(selectedRateType),
      negotiationNote: proposeRate && formData.negotiationNote ? formData.negotiationNote : undefined,
      negotiatedRateType: proposeRate && formData.negotiatedRate ? selectedRateType : selectedRateType,
    });
  };

  if (authLoading || loadingContractor) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <Loader2 size={40} className="animate-spin text-primary opacity-80" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <Card className="text-center py-12 px-8 overflow-hidden relative shadow-2xl border-white/50 bg-white/80 backdrop-blur-xl">
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16" />
            <LogIn size={40} className="mx-auto mb-6 text-primary" />
            <h2 className="text-2xl font-bold text-text-primary mb-3">Authentication Required</h2>
            <p className="text-text-secondary mb-8 leading-relaxed">
              You need to be logged in to securely submit a booking request. Connect your account to proceed.
            </p>
            <Link href={`/login?redirect=/book/${contractorId}`}>
              <Button className="w-full h-12 text-base font-bold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 rounded-xl">
                Sign In to Continue
              </Button>
            </Link>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (!contractor) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <Card className="text-center py-12 px-8">
          <h2 className="text-xl font-bold text-text-primary mb-2">Resource not found</h2>
          <Link href={`${basePath}/browse`}>
            <Button variant="secondary" className="rounded-xl mt-4">Back to Marketplace</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md">
          <Card className="text-center py-12 px-8 overflow-hidden relative border-none shadow-[0_20px_50px_rgba(0,0,0,0.1)] bg-white">
            <div className="absolute inset-0 bg-gradient-to-br from-success/5 to-transparent pointer-events-none" />
            
            <motion.div 
               initial={{ scale: 0 }} 
               animate={{ scale: 1 }} 
               transition={{ type: "spring", stiffness: 200, damping: 15 }}
               className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6 shadow-highlight"
            >
              <CheckCircle size={40} className="text-success" />
            </motion.div>
            
            <h2 className="text-3xl font-black text-text-primary mb-3 tracking-tight">
              Request Sent!
            </h2>
            <p className="text-text-secondary mb-8 text-base leading-relaxed">
              Your booking request for <span className="font-bold text-text-primary">{contractor.name}</span> has been securely transmitted. The vendor will review it shortly.
            </p>
            <div className="flex flex-col gap-3">
              <Link href="/dashboard/my-requests">
                <Button className="w-full h-12 text-base font-bold shadow-md hover:shadow-lg transition-all rounded-xl border border-primary/20 bg-primary/5 text-primary hover:bg-primary/10">
                  Track Your Request
                </Button>
              </Link>
              <Link href={`${basePath}/browse`}>
                <Button className="w-full h-12 text-base font-bold bg-text-primary text-white hover:bg-black transition-colors rounded-xl shadow-lg">
                  Browse More Resources
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  const selectedRateType = searchParams?.get("rateType") || contractor.rateType || "daily";
  let rateValue = 0;
  if (selectedRateType === 'hourly') rateValue = contractor.hourlyRate || ((contractor.rateType || 'hourly') === 'hourly' ? (contractor.rateAmount || 0) : ((contractor.rateType || 'daily') === 'daily' ? (contractor.rateAmount || 0) / 8 : (contractor.rateAmount || 0) / 160));
  else if (selectedRateType === 'monthly') rateValue = contractor.monthlyRate || ((contractor.rateType || 'monthly') === 'monthly' ? (contractor.rateAmount || 0) : ((contractor.rateType || 'daily') === 'daily' ? (contractor.rateAmount || 0) * 20 : (contractor.rateAmount || 0) * 160));
  else rateValue = contractor.dailyRate || ((contractor.rateType || 'daily') === 'daily' ? (contractor.rateAmount || 0) : ((contractor.rateType || 'hourly') === 'hourly' ? (contractor.rateAmount || 0) * 8 : (contractor.rateAmount || 0) / 20));

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-bg-main pb-20">
      {/* Premium Header */}
      <div className="h-48 w-full bg-gradient-to-r from-primary/10 via-primary/5 to-transparent absolute top-0 left-0 pointer-events-none border-b border-border/50" />
      
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 py-10 relative z-10">
        <Link
          href={`${basePath}/contractors/${contractor.id}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-text-secondary hover:text-primary mb-8 transition-colors group bg-white/50 px-4 py-2 rounded-full border border-border shadow-sm backdrop-blur-sm hover:bg-white"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Back to Resource Profile
        </Link>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Main Booking Form */}
          <div className="xl:col-span-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest">
                   <Sparkles size={14} /> Formal Request
                </div>
                <h1 className="text-4xl md:text-5xl font-black text-text-primary mb-3 tracking-tighter">
                  Initiate Engagement
                </h1>
                <p className="text-text-secondary text-lg">
                  Provide detailed project parameters to ensure a smooth onboarding process for <span className="font-bold">{contractor.name}</span>.
                </p>
              </div>

              <Card className="overflow-hidden border border-border/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-white/80 backdrop-blur-xl">
                <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
                  {error && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="bg-red-50 border border-red-200 text-red-700 text-sm px-5 py-4 rounded-xl flex items-start gap-3">
                      <AlertCircle size={18} className="shrink-0 mt-0.5" />
                      <div>
                        <strong className="block font-bold">Error submitting request</strong>
                        {error}
                      </div>
                    </motion.div>
                  )}

                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-bold text-text-primary mb-1 flex items-center gap-2">
                        <Briefcase size={18} className="text-primary" /> Project Specifics
                      </h3>
                      <p className="text-sm text-text-secondary mb-4">What will this resource be working on?</p>
                      
                      <div className="space-y-5">
                        <Input
                          label="Assignment Title"
                          placeholder="e.g., Senior Frontend Engineer - Core Platform Team"
                          value={formData.jobTitle}
                          onChange={(e) => handleChange("jobTitle", e.target.value)}
                          required
                          className="h-12 bg-bg-main/50"
                        />

                        <Textarea
                          label="Scope of Work & Deliverables"
                          placeholder="Provide a comprehensive brief of the expected responsibilities, technical stack, and outcomes..."
                          rows={6}
                          value={formData.projectScope}
                          onChange={(e) => handleChange("projectScope", e.target.value)}
                          required
                          className="bg-bg-main/50 resize-none min-h-[120px]"
                        />
                      </div>
                    </div>

                    <div className="pt-6 border-t border-border/50">
                      <h3 className="text-lg font-bold text-text-primary mb-1 flex items-center gap-2">
                        <Clock size={18} className="text-primary" /> Schedule
                      </h3>
                      <p className="text-sm text-text-secondary mb-4">When is this engagement taking place?</p>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <Input
                          label="Commencement Date"
                          type="date"
                          max="9999-12-31"
                          value={formData.startDate}
                          onChange={(e) => handleChange("startDate", e.target.value)}
                          required
                          className="h-12 bg-bg-main/50 focus:bg-white transition-colors"
                        />
                        <Input
                          label="Target Completion Date"
                          type="date"
                          max="9999-12-31"
                          value={formData.endDate}
                          onChange={(e) => handleChange("endDate", e.target.value)}
                          required
                          className="h-12 bg-bg-main/50 focus:bg-white transition-colors"
                        />
                      </div>
                    </div>

                    <div className="pt-6 border-t border-border/50">
                      <h3 className="text-lg font-bold text-text-primary mb-1 flex items-center gap-2">
                        <Building2 size={18} className="text-primary" /> Commercials
                      </h3>
                      <p className="text-sm text-text-secondary mb-5">Current rate: <strong className="text-text-primary font-bold bg-primary/10 text-primary px-2 py-0.5 rounded ml-1 tracking-wide">{formatCurrency(rateValue)}/{selectedRateType.replace('ly', '').replace('dai', 'day')}</strong></p>
                      
                      <div className="bg-bg-main/30 border border-border rounded-2xl p-5 hover:border-primary/30 transition-colors">
                        <div className="flex items-center justify-between cursor-pointer group" onClick={() => setProposeRate(!proposeRate)}>
                          <div>
                            <span className="font-bold text-text-primary block mb-0.5 group-hover:text-primary transition-colors">Negotiate Terms</span>
                            <span className="text-sm text-text-secondary block">Propose a different compensation rate for this engagement.</span>
                          </div>
                          <div className={`w-12 h-6 rounded-full transition-colors flex items-center px-1 relative shrink-0 ${proposeRate ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-700'}`}>
                            <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-300 ${proposeRate ? 'translate-x-6' : 'translate-x-0'}`} />
                          </div>
                        </div>
                        
                        <AnimatePresence>
                          {proposeRate && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0, marginTop: 0 }} 
                              animate={{ opacity: 1, height: "auto", marginTop: 20 }} 
                              exit={{ opacity: 0, height: 0, marginTop: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="space-y-4 pt-4 border-t border-border/50">
                                <Input
                                  label={`Proposed Rate (${selectedRateType.replace('ly', '').replace('dai', 'day')})`}
                                  type="number"
                                  placeholder={`e.g. ${rateValue}`}
                                  value={formData.negotiatedRate}
                                  onChange={(e) => handleChange("negotiatedRate", e.target.value)}
                                  required={proposeRate}
                                  className="h-12 bg-white dark:bg-bg-main"
                                />
                                <Textarea
                                  label="Rationale for Rate"
                                  placeholder="Provide context for the vendor regarding the proposed rate adjustment..."
                                  rows={3}
                                  value={formData.negotiationNote}
                                  onChange={(e) => handleChange("negotiationNote", e.target.value)}
                                  className="bg-white dark:bg-bg-main resize-none"
                                />
                                <div className="flex items-start gap-2 bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 p-3 rounded-lg text-sm">
                                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                                  <p>Vendors reserve the right to accept, decline, or counter your proposed rate.</p>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 mt-8 border-t border-border">
                    <Button
                      type="submit"
                      className="w-full sm:w-auto h-14 px-8 text-lg font-bold right-2 gap-3 shadow-xl hover:shadow-primary/25 hover:scale-[1.02] transition-all rounded-xl relative overflow-hidden group"
                      disabled={requestBooking.isPending}
                    >
                      <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                      {requestBooking.isPending ? (
                        <div className="flex items-center gap-2 relative z-10">
                           <Loader2 size={20} className="animate-spin" /> Processsing...
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 relative z-10">
                          Submit Engagement Request <Send size={18} className="translate-y-px" />
                        </div>
                      )}
                    </Button>
                    <p className="text-center sm:text-left text-xs text-text-muted mt-4">
                      By submitting this request, you agree to Crewly's Terms of Service and Privacy Policy.
                    </p>
                  </div>
                </form>
              </Card>
            </motion.div>
          </div>

          {/* Sidebar - Interactive Resource Summary */}
          <div className="xl:col-span-4">
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="sticky top-28">
              
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary to-blue-600 rounded-[2rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
                <Card className="relative p-7 border border-white/40 shadow-2xl bg-white/90 dark:bg-black/60 backdrop-blur-2xl rounded-[1.75rem]">
                  
                  {/* Status indicator */}
                  <div className="absolute top-6 right-6">
                     <span className="relative flex h-3 w-3">
                        {contractor.availabilityType === 'immediate' || contractor.isAvailable ? (
                          <>
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-success shadow-[0_0_8px_rgba(34,197,94,0.8)]"></span>
                          </>
                        ) : (
                           <span className="relative inline-flex rounded-full h-3 w-3 bg-warning"></span>
                        )}
                      </span>
                  </div>

                  <h3 className="text-xs font-black text-text-muted uppercase tracking-widest mb-6 border-b border-border/50 pb-2">
                    Resource Overview
                  </h3>

                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary/10 to-blue-500/10 border border-primary/20 rounded-2xl flex items-center justify-center shadow-inner">
                      <span className="text-2xl font-black text-primary drop-shadow-sm">
                        {contractor.name.split(" ").map((n: string) => n[0]).join("")}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-xl font-black text-text-primary tracking-tight">
                        {contractor.name}
                      </h4>
                      <Badge variant="secondary" className="px-2.5 py-0.5 mt-1 font-bold text-[10px] tracking-wider border border-border/50 bg-bg-main shadow-sm">
                        {contractor.trade}
                      </Badge>
                    </div>
                  </div>

                  <div className="bg-bg-main/50 rounded-xl p-5 space-y-4 mb-6 border border-border/30">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-text-secondary font-medium">Standard Rate</span>
                      <span className="font-black text-lg text-text-primary">
                        {formatCurrency(rateValue)}<span className="text-xs font-semibold text-text-muted ml-0.5 uppercase">/{selectedRateType.replace('ly', '').replace('dai', 'day')}</span>
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-text-secondary font-medium">Location</span>
                      <span className="flex items-center gap-1.5 font-bold text-text-primary bg-white dark:bg-bg-main/80 px-2 py-1 rounded-md border border-border shadow-sm">
                        <MapPin size={12} className="text-primary" />
                        {contractor.location}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-text-secondary font-medium">Experience Level</span>
                      <span className="font-bold text-text-primary">
                        {contractor.experienceYears} Years
                      </span>
                    </div>
                  </div>

                  {contractor.resumeUrl ? (
                    <Button
                      variant="outline"
                      className="w-full gap-2 h-12 border border-primary/20 bg-primary/5 hover:bg-primary hover:text-white transition-all duration-300 font-bold rounded-xl group/btn overflow-hidden relative"
                      onClick={() => setViewingResume(true)}
                    >
                      <FileText size={18} className="group-hover/btn:-translate-y-8 absolute transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]" />
                      <span className="translate-y-8 group-hover/btn:translate-y-0 opacity-0 group-hover/btn:opacity-100 absolute transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]">View Document</span>
                      <span className="group-hover/btn:opacity-0 group-hover/btn:translate-y-8 transition-all duration-300 flex items-center gap-2 ease-[cubic-bezier(0.34,1.56,0.64,1)]"><FileText size={18} /> View Resume</span>
                    </Button>
                  ) : (
                    <div className="w-full text-center p-3 text-xs font-bold text-text-muted bg-bg-main/50 rounded-xl border border-border border-dashed">
                      No Resume Uploaded
                    </div>
                  )}
                  
                  <div className="mt-6 pt-5 border-t border-border/50 text-center">
                    <p className="text-xs text-text-secondary leading-relaxed font-medium">
                      Requests are typically reviewed within <span className="text-text-primary font-bold">24-48 hours</span>. The vendor will coordinate directly upon acceptance.
                    </p>
                  </div>
                </Card>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
      
      <ResumeViewer
        isOpen={viewingResume}
        onClose={() => setViewingResume(false)}
        resumeUrl={contractor.resumeUrl || ""}
        contractorName={contractor.name}
      />
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <Loader2 size={40} className="animate-spin text-primary opacity-80" />
      </div>
    }>
      <BookingPageContent />
    </Suspense>
  );
}