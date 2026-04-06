"use client";

import { useAuth } from "@/store/AuthContext";
import { trpc } from "@/lib/trpc/client";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Loader2, CheckCircle2, Building2, Calendar, MapPin, Briefcase } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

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
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Parse IDs from query params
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

  // Fetch all contractors and filter by IDs
  const { data: allContractors = [], isLoading: contractorsLoading } = trpc.contractors.getAll.useQuery(undefined, {
    enabled: contractorIds.length > 0,
  });

  const selectedContractors = allContractors.filter((c) => contractorIds.includes(c.id));

  // Get the requestBooking mutation
  const requestBooking = trpc.bookings.requestBooking.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    // Validate form
    if (!jobTitle.trim()) return setErrorMessage("Job title is required");
    if (!projectScope.trim()) return setErrorMessage("Project scope is required");
    if (!startDate) return setErrorMessage("Start date is required");
    if (!endDate) return setErrorMessage("End date is required");

    if (new Date(startDate) >= new Date(endDate)) {
      setErrorMessage("Start date must be before end date");
      return;
    }

    setIsSubmitting(true);

    try {
      // Loop through each contractor and create a booking request
      const bookingResults = await Promise.all(
        selectedContractors.map((contractor) =>
          requestBooking.mutateAsync({
            contractorId: contractor.id,
            jobTitle: jobTitle.trim(),
            projectScope: projectScope.trim(),
            startDate: startDate,
            endDate: endDate,
          })
        )
      );

      const successCount = bookingResults.filter((r) => r !== null).length;
      setSuccessMessage(
        `Successfully sent booking requests to ${successCount} contractor${successCount !== 1 ? "s" : ""}!`
      );

      // Reset form
      setJobTitle("");
      setProjectScope("");
      setStartDate("");
      setEndDate("");

      // Redirect after a short delay
      setTimeout(() => {
        router.push("/dashboard/my-requests");
      }, 2500);
    } catch (error: any) {
        if (error?.data?.code === 'CONFLICT' || error?.message?.includes('unavailable') || error?.data?.httpStatus === 409) {
          setErrorMessage("This contractor is currently unavailable");
        } else if (error?.message?.includes('own contractor')) {
          setErrorMessage("You cannot book your own contractor. Please unselect any contractors you already manage.");
        } else {
          setErrorMessage(error instanceof Error ? error.message : "Failed to send booking requests");
        }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Auth guard
  if (authLoading || contractorsLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-text-secondary">
        <Loader2 className="h-8 w-8 animate-spin mb-4" />
        <p>Loading bulk booking tool...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <Card className="max-w-md mx-auto p-10 text-center shadow-sm border border-border">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <Building2 className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-2xl font-semibold mb-3 text-text-primary">Login Required</h1>
        <p className="mb-8 text-text-secondary">Please log in as a client to submit booking requests for multiple contractors.</p>
        <Button type="button" className="w-full h-12" onClick={() => router.push("/login")}>
          Sign in to Continue
        </Button>
      </Card>
    );
  }

  // No resources selected
  if (contractorIds.length === 0) {
    return (
      <Card className="max-w-md mx-auto p-10 text-center shadow-sm border border-border">
        <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <Briefcase className="w-8 h-8 text-orange-500" />
        </div>
        <h1 className="text-2xl font-semibold mb-3 text-text-primary">No resources selected</h1>
        <p className="mb-8 text-text-secondary">Please select contractors from the browser to assemble your team.</p>
        <Button type="button" className="w-full h-12" onClick={() => router.push("/browse")}>
          Browse Resources
        </Button>
      </Card>
    );
  }

  // Success state
  if (successMessage) {
    return (
      <Card className="max-w-md mx-auto p-10 text-center shadow-sm border border-border">
        <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-8 h-8 text-green-500" />
        </div>
        <h1 className="text-2xl font-semibold mb-2 text-text-primary">Requests Sent!</h1>
        <p className="mb-6 text-text-secondary font-medium">{successMessage}</p>
        <div className="flex items-center gap-3 w-full bg-bg-section p-4 rounded-xl mb-6">
          <Loader2 className="w-5 h-5 animate-spin text-text-muted" />
          <p className="text-sm text-text-secondary">Redirecting to your dashboard...</p>
        </div>
        <Button type="button" variant="secondary" className="w-full" onClick={() => {
          router.push("/dashboard/my-requests");
        }}>
          Go to Dashboard Now
        </Button>
      </Card>
    );
  }

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
      
      {/* Booking Form Layout */}
      <div className="lg:col-span-7 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold text-text-primary tracking-tight">Bulk Request</h1>
          <p className="text-text-secondary mt-2">
            You are requesting a team of {selectedContractors.length} professionals.
          </p>
        </div>

        <Card className="p-6 sm:p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            {errorMessage && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm font-medium">
                {errorMessage}
              </div>
            )}

            <div className="space-y-5">
              <Input
                label="Job / Project Title"
                placeholder="e.g. Senior Full Stack Feature Team"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                required
              />

              <Textarea
                label="Job Description & Requirements"
                placeholder="Describe your requirements for this team..."
                value={projectScope}
                onChange={(e) => setProjectScope(e.target.value)}
                required
                rows={5}
                className="custom-scrollbar"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Start Date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
                <Input
                  label="End Date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 text-base mt-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Dispatching Requests...
                </>
              ) : (
                `Send Requests to ${selectedContractors.length} Contractors`
              )}
            </Button>
          </form>
        </Card>
      </div>

      {/* Selected Roster Sidebar */}
      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between mt-2 mb-1">
          <h3 className="font-semibold text-text-primary">Selected Roster</h3>
          <Badge variant="default" className="bg-bg-section">{selectedContractors.length} in team</Badge>
        </div>

        <div className="space-y-3 custom-scrollbar overflow-y-auto max-h-[600px] pr-2 pb-10">
          {selectedContractors.map((contractor) => (
            <Card key={contractor.id} className="p-4 shadow-sm hover:border-border-light transition-colors relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-[100px] -mr-8 -mt-8 transition-transform group-hover:scale-110" />
              <div className="relative z-10 flex flex-col gap-2">
                <div>
                  <h4 className="font-semibold text-text-primary leading-tight">{contractor.name}</h4>
                  <p className="text-sm text-text-secondary">{contractor.primarySkill}</p>
                </div>
                
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <Badge variant="default" className="bg-bg-section font-medium text-text-secondary text-xs rounded-lg px-2">
                    {formatCurrency(contractor.rateAmount ?? 0)} / {contractor.rateType === "Hourly" ? "hr" : contractor.rateType === "Monthly" ? "mo" : "day"}
                  </Badge>
                  <span className="text-xs text-text-muted flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {contractor.location}
                  </span>
                </div>
              </div>
            </Card>
          ))}

          <Button type="button" variant="secondary" className="w-full mt-4 h-11 border-dashed" onClick={() => router.push("/browse")}>
            Add More People
          </Button>
        </div>
      </div>
    </div>
  );
}

