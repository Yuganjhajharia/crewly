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
import { formatCurrency } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Send,
  MapPin,
  CheckCircle,
  Loader2,
  LogIn,
  FileText,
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
      router.push('/dashboard/my-requests');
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

  if (authLoading) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center px-4">
        <Card className="text-center py-12 px-8 max-w-md">
          <LogIn size={32} className="mx-auto mb-4 text-primary" />
          <h2 className="text-xl font-semibold text-text-primary mb-2">
            Sign in to book a resource
          </h2>
          <p className="text-text-secondary mb-6">
            You need to be logged in to submit a booking request.
          </p>
          <Link href={`/login?redirect=/book/${contractorId}`}>
            <Button className="gap-2">
              <LogIn size={16} />
              Sign In
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (loadingContractor) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  if (!contractor) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <Card className="text-center py-12 px-8">
          <h2 className="text-xl font-semibold text-text-primary mb-2">
            Resource not found
          </h2>
          <Link href={`${basePath}/browse`}>
            <Button variant="secondary">Back to Browse</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center px-4">
        <Card className="text-center py-12 px-8 max-w-md">
          <div className="w-16 h-16 bg-success-bg rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={32} className="text-green-600" />
          </div>
          <h2 className="text-2xl font-semibold text-text-primary mb-2">
            Booking Request Sent!
          </h2>
          <p className="text-text-secondary mb-6">
            Your booking request for {contractor.name} has been submitted to the
            vendor. They will review and respond shortly.
          </p>
          <div className="flex flex-col gap-3">
            <Link href="/dashboard">
              <Button className="w-full">Go to Dashboard</Button>
            </Link>
            <Link href={`${basePath}/browse`}>
              <Button variant="secondary" className="w-full">
                Browse More Resources
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-main">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 py-8">
        <Link
          href={`${basePath}/contractors/${contractor.id}`}
          className="inline-flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary mb-6 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Profile
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <Card>
              <h1 className="text-2xl font-semibold text-text-primary mb-1">
                Request to Book
              </h1>
              <p className="text-text-secondary mb-8">
                Fill in your project details to request {contractor.name}.
              </p>

              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
                    {error}
                  </div>
                )}

                <Input
                  label="Job Title"
                  placeholder="e.g., Electrical Installation - Office Fit-out"
                  value={formData.jobTitle}
                  onChange={(e) => handleChange("jobTitle", e.target.value)}
                  required
                />

                <Textarea
                  label="Job Description"
                  placeholder="Describe the project, tasks, and deliverables..."
                  rows={5}
                  value={formData.projectScope}
                  onChange={(e) => handleChange("projectScope", e.target.value)}
                  required
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Input
                    label="Start Date"
                    type="date"
                    max="9999-12-31"
                    value={formData.startDate}
                    onChange={(e) => handleChange("startDate", e.target.value)}
                    required
                  />
                  <Input
                    label="End Date"
                    type="date"
                    max="9999-12-31"
                    value={formData.endDate}
                    onChange={(e) => handleChange("endDate", e.target.value)}
                    required
                  />
                </div>

                <div className="pt-4 border-t border-border">
                  <div className="mb-4">
                    <label className="flex items-center gap-2 text-sm font-medium text-text-primary cursor-pointer w-fit mb-3">
                      <input 
                        type="checkbox" 
                        checked={proposeRate}
                        onChange={(e) => setProposeRate(e.target.checked)}
                        className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                      />
                      Propose a different rate?
                    </label>
                    
                    {proposeRate && (
                      <div className="pl-6 animate-in slide-in-from-top-2 duration-200 space-y-4">
                        <Input
                            label={`Proposed Rate (${(searchParams?.get("rateType") || contractor.rateType || 'daily').replace('ly', '').replace('dai', 'day')})`}
                          type="number"
                          placeholder={`Enter amount (e.g. ${contractor.rateAmount})`}
                          value={formData.negotiatedRate}
                          onChange={(e) => handleChange("negotiatedRate", e.target.value)}
                          required={proposeRate}
                        />
                        <Textarea
                          label="Negotiation Note"
                          placeholder="Give a brief reason for the proposed rate (optional)"
                          rows={2}
                          value={formData.negotiationNote}
                          onChange={(e) => handleChange("negotiationNote", e.target.value)}
                        />
                        <p className="text-xs text-text-muted mt-1">If accepted, the vendor agrees to provide the resource at this rate.</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-border">
                  <Button
                    type="submit"
                    size="lg"
                    className="gap-2"
                    disabled={requestBooking.isPending}
                  >
                    {requestBooking.isPending ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Send size={16} />
                    )}
                    {requestBooking.isPending
                      ? "Submitting..."
                      : "Submit Booking Request"}
                  </Button>
                </div>
              </form>
            </Card>
          </div>

          {/* Sidebar - Resource Summary */}
          <div>
            <Card className="sticky top-[96px]">
              <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-4">
                Booking Summary
              </h3>

              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border">
                <div className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center">
                  <span className="text-sm font-semibold text-primary">
                    {contractor.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </span>
                </div>
                <div>
                  <h4 className="text-base font-semibold text-text-primary">
                    {contractor.name}
                  </h4>
                  <p className="text-sm text-text-secondary">
                    {contractor.trade}
                  </p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Rate</span>
                  <span className="font-semibold text-text-primary">
                    {(() => {
                      const selectedRateType = searchParams?.get("rateType") || contractor.rateType || "daily";
                      let rateValue = 0;
                      if (!contractor) rateValue = 0;
                      else if (selectedRateType === 'hourly') rateValue = contractor.hourlyRate || ((contractor.rateType || 'hourly') === 'hourly' ? (contractor.rateAmount || 0) : ((contractor.rateType || 'daily') === 'daily' ? (contractor.rateAmount || 0) / 8 : (contractor.rateAmount || 0) / 160));
                      else if (selectedRateType === 'monthly') rateValue = contractor.monthlyRate || ((contractor.rateType || 'monthly') === 'monthly' ? (contractor.rateAmount || 0) : ((contractor.rateType || 'daily') === 'daily' ? (contractor.rateAmount || 0) * 20 : (contractor.rateAmount || 0) * 160));
                      else rateValue = contractor.dailyRate || ((contractor.rateType || 'daily') === 'daily' ? (contractor.rateAmount || 0) : ((contractor.rateType || 'hourly') === 'hourly' ? (contractor.rateAmount || 0) * 8 : (contractor.rateAmount || 0) / 20));
                      
                      return `${formatCurrency(rateValue)}/${selectedRateType.replace('ly', '').replace('dai', 'day')}`;
                    })()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Location</span>
                  <span className="flex items-center gap-1 text-text-primary">
                    <MapPin size={13} />
                    {contractor.location}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Experience</span>
                  <span className="text-text-primary">
                    {contractor.experienceYears} years
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-secondary">Status</span>
                  <Badge variant={(contractor.availabilityType === 'immediate' || contractor.isAvailable) ? "available" : "assigned"}>
                    {(contractor.availabilityType === 'immediate' || contractor.isAvailable) ? "Available" : "On Assignment"}
                  </Badge>
                </div>
              </div>

              <div className="p-3 bg-bg-section rounded-xl mb-4">
                <p className="text-xs text-text-secondary leading-relaxed">
                  After submitting, the vendor will review your request and
                  respond within 24 hours. You&apos;ll receive a notification
                  when they accept or decline.
                </p>
              </div>

              {contractor.resumeUrl && (
                <Button
                  variant="secondary"
                  className="w-full gap-2 border-border shadow-sm hover:border-primary hover:text-primary transition-all font-semibold"
                  onClick={() => setViewingResume(true)}
                >
                  <FileText size={16} /> View Resource Resume
                </Button>
              )}
            </Card>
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
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    }>
      <BookingPageContent />
    </Suspense>
  );
}