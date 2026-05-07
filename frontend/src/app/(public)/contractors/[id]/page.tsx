"use client";

import { useParams, useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc/client";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useAuth } from "@/store/AuthContext";
import { ResumeViewer } from "@/components/modals/ResumeViewer";
import {
  MapPin,
  Clock,
  Briefcase,
  ArrowLeft,
  Send,
  Loader2,
  LogIn,
  UserPlus,
  X,
  FileText,
  Star,
  Building2,
  Calendar,
  CheckCircle2,
  Phone,
  Mail,
  ShieldCheck,
  Zap
} from "lucide-react";

export default function ContractorProfilePage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const { user, activeRole } = useAuth();

  const isVendorMode = activeRole === "vendor";

  const backLink = pathname.startsWith("/dashboard")
    ? (isVendorMode ? "/dashboard/bench" : "/dashboard/browse")
    : "/browse";
  const backLabel = pathname.startsWith("/dashboard") && isVendorMode ? "Back to Bench" : "Back to Browse";

  const basePath = pathname.startsWith("/dashboard") ? "/dashboard" : "";
  const contractorId = parseInt(params.id as string);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  const handleBookClick = () => {
    if (user) {
      router.push(`${basePath}/book/${contractorId}`);
    } else {
      setShowAuthModal(true);
    }
  };

  const { data: contractor, isLoading } = trpc.contractors.getById.useQuery(
    { id: contractorId },
    { enabled: !isNaN(contractorId) }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-primary" />
        <span className="ml-3 text-text-secondary font-medium">Loading profile...</span>
      </div>
    );
  }

  if (!contractor) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center p-4">
        <Card className="text-center py-16 px-8 max-w-lg w-full shadow-sm rounded-2xl">
          <div className="w-20 h-20 bg-bg-section rounded-full flex items-center justify-center mx-auto mb-6">
            <UserPlus size={32} className="text-text-muted" />
          </div>
          <h2 className="text-2xl font-bold text-text-primary mb-3 tracking-tight">
            Resource Not Found
          </h2>
          <p className="text-text-secondary mb-8">
            The resource profile you are looking for doesn't exist or may have been removed from the platform.
          </p>
          <Link href={backLink}>
            <Button variant="secondary" className="h-12 px-8 rounded-full">
              <ArrowLeft size={16} className="mr-2" /> {backLabel}
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  const initials = contractor.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const isAvailable = contractor.availabilityType === 'immediate' || contractor.isAvailable;
  const isOwner = isVendorMode && user?.id === contractor.vendorId;

  const mockRating = (4.5 + Math.random() * 0.5).toFixed(1);
  const mockJobs = Math.floor(Math.random() * 20) + 3;

  return (
    <>
      <ResumeViewer
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
        resumeUrl={contractor.resumeUrl || ""}
        contractorName={contractor.name}
      />

      {/* Auth Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-md" onClick={() => setShowAuthModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setShowAuthModal(false)} className="absolute top-5 right-5 text-text-muted hover:text-text-primary transition-colors bg-bg-section p-2 rounded-full">
              <X size={20} />
            </button>
            <div className="text-center mb-8 mt-2">
              <div className="w-20 h-20 bg-bg-section rounded-full flex items-center justify-center mx-auto mb-6 shrink-0">
                <LogIn size={32} className="text-primary" />
              </div>
              <h3 className="text-2xl font-black text-text-primary mb-3 tracking-tight">Sign in to hire</h3>
              <p className="text-sm text-text-secondary leading-relaxed">
                Create an account or sign in to request a booking for <span className="font-bold text-text-primary">{contractor.name}</span>.
              </p>
            </div>
            <div className="space-y-3">
              <Link href="/login" className="block">
                <Button className="w-full gap-2 h-14 rounded-xl font-bold shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5">
                  <LogIn size={18} />
                  Sign In to Continue
                </Button>
              </Link>
              <Link href="/signup" className="block">
                <Button variant="secondary" className="w-full gap-2 h-14 rounded-xl font-bold border-2 border-border hover:bg-bg-section transition-colors">
                  <UserPlus size={18} />
                  Create Free Account
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Page Content */}
      <div className="min-h-screen bg-bg-main pb-24">

        {/* Cover Header */}
        <div className="h-48 md:h-64 bg-primary w-full relative overflow-hidden">
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-brand/20 rounded-full blur-3xl" />
          <div className="absolute top-12 left-10 w-64 h-64 bg-white/5 rounded-full blur-3xl" />

          <div className="max-w-[1100px] mx-auto px-4 md:px-8 h-full relative z-10 pt-6">
            <Link
              href={backLink}
              className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white transition-colors bg-white/10 hover:bg-white/20 py-2 px-4 rounded-full border border-white/20 w-fit"
            >
              <ArrowLeft size={16} />
              {backLabel}
            </Link>
          </div>
        </div>

        <div className="max-w-[1100px] mx-auto px-4 md:px-8 -mt-20 md:-mt-24 relative z-20">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="p-6 md:p-8 rounded-2xl shadow-sm border border-border">
                <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">

                  <div className="w-28 h-28 md:w-32 md:h-32 bg-bg-section border-4 border-white shadow-lg rounded-2xl overflow-hidden flex items-center justify-center shrink-0 -mt-16 sm:mt-0">
                    <span className="text-3xl md:text-4xl font-black text-text-secondary">
                      {initials}
                    </span>
                  </div>

                  <div className="flex-1 pt-2 sm:pt-0">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <h1 className="text-3xl md:text-4xl font-black text-text-primary tracking-tight capitalize">
                        {contractor.name}
                      </h1>

                      <Badge variant={isAvailable ? "available" : "assigned"} className="px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full">
                        {isAvailable ? (
                          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" /> Available Now</span>
                        ) : (
                          contractor.availabilityType === 'scheduled' && contractor.availableFrom
                            ? "Available " + formatDate(contractor.availableFrom)
                            : "On Assignment"
                        )}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2 mb-4">
                      <Briefcase size={18} className="text-primary" />
                      <span className="text-lg font-medium text-text-secondary">{contractor.trade}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-text-secondary">
                      <div className="flex items-center gap-1.5 bg-bg-section px-3 py-1.5 rounded-lg border border-border">
                        <MapPin size={16} className="text-text-muted" />
                        {contractor.location}
                      </div>
                      <div className="flex items-center gap-1.5 bg-bg-section px-3 py-1.5 rounded-lg border border-border">
                        <Clock size={16} className="text-text-muted" />
                        {contractor.experienceYears}y total exp.
                      </div>
                      {contractor.relevantExperience !== undefined && contractor.relevantExperience !== null && (
                        <div className="flex items-center gap-1.5 bg-info text-text-secondary px-3 py-1.5 rounded-lg border border-border">
                          <Star size={14} className="text-text-muted" />
                          {contractor.relevantExperience}y relevant
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 bg-warning text-callout px-3 py-1.5 rounded-lg border border-border">
                        <Star size={16} className="fill-callout text-callout" />
                        {mockRating} ({mockJobs} jobs)
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              {contractor.bio && (
                <Card className="p-6 md:p-8 rounded-2xl shadow-sm border border-border">
                  <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
                    <UserPlus size={20} className="text-primary" />
                    Professional Summary
                  </h3>
                  <div className="text-sm leading-relaxed text-text-secondary bg-bg-section/50 p-5 rounded-xl border border-border whitespace-pre-wrap">
                    {contractor.bio}
                  </div>
                </Card>
              )}

              {/* Skills Section */}
              {(contractor.primarySkill || (contractor.secondarySkills && contractor.secondarySkills.length > 0)) && (
                <Card className="p-6 md:p-8 rounded-2xl shadow-sm border border-border">
                  <h3 className="text-lg font-bold text-text-primary mb-6 flex items-center gap-2">
                    <Zap size={20} className="text-callout" />
                    Verified Skills
                  </h3>

                  <div className="space-y-6">
                    {contractor.primarySkill && (
                      <div>
                        <div className="text-xs font-bold text-text-muted uppercase tracking-widest mb-3">
                          Core Expertise
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {[contractor.primarySkill].filter(Boolean).map((skill) => (
                            <div key={skill} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-sm font-medium shadow-sm transition-transform hover:-translate-y-0.5">
                              <ShieldCheck size={14} className="text-brand" />
                              {skill}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {contractor.secondarySkills && contractor.secondarySkills.length > 0 && (
                      <div className="pt-2">
                        <div className="text-xs font-bold text-text-muted uppercase tracking-widest mb-3">
                          Familiar With
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(contractor.secondarySkills || []).map((skill: string) => (
                            <span key={skill} className="px-4 py-2 rounded-xl bg-bg-section text-text-secondary text-sm font-medium hover:bg-brand transition-colors cursor-default">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </div>

            {/* Right Column: Hiring/Pricing & Resume */}
            <div className="lg:col-span-1 space-y-6">

              <Card className="rounded-2xl shadow-sm border border-border bg-white sticky top-24 overflow-hidden">
                <div className="p-6 md:p-7">
                  <div className="text-center pb-6 border-b border-border">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-bg-section border border-border text-text-muted text-[10px] font-bold tracking-widest uppercase mb-5">
                      Pricing Summary
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { label: 'Hourly', value: contractor.hourlyRate || ((contractor.rateType || 'hourly') === 'hourly' ? (contractor.rateAmount || 0) : ((contractor.rateType || 'daily') === 'daily' ? (contractor.rateAmount || 0) / 8 : (contractor.rateAmount || 0) / 160)), icon: Clock },
                        { label: 'Daily', value: contractor.dailyRate || ((contractor.rateType || 'daily') === 'daily' ? (contractor.rateAmount || 0) : ((contractor.rateType || 'hourly') === 'hourly' ? (contractor.rateAmount || 0) * 8 : (contractor.rateAmount || 0) / 20)), icon: Briefcase },
                        { label: 'Monthly', value: contractor.monthlyRate || ((contractor.rateType || 'monthly') === 'monthly' ? (contractor.rateAmount || 0) : ((contractor.rateType || 'daily') === 'daily' ? (contractor.rateAmount || 0) * 20 : (contractor.rateAmount || 0) * 160)), icon: Calendar }
                      ].map((rate) => {
                        const isMain = (contractor.rateType || 'daily').toLowerCase() === rate.label.toLowerCase();
                        return (
                          <div key={rate.label} className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${isMain ? 'bg-primary border-primary shadow-sm' : 'bg-bg-section border-border'}`}>
                            <div className="flex items-center gap-2.5">
                              <div className={`p-1.5 rounded-lg ${isMain ? 'bg-white/10 text-white' : 'bg-white text-text-muted border border-border shadow-sm'}`}>
                                <rate.icon size={14} />
                              </div>
                              <span className={`text-[10px] font-bold uppercase tracking-wider ${isMain ? 'text-white/70' : 'text-text-muted'}`}>{rate.label}</span>
                            </div>
                            <div className="flex items-baseline gap-0.5">
                              <span className={`text-xs font-bold ${isMain ? 'text-white/60' : 'text-text-muted'}`}>₹</span>
                              <span className={`text-base font-black tracking-tight ${isMain ? 'text-white' : 'text-text-primary'}`}>
                                {Math.round(rate.value).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className={`mt-5 text-[11px] font-bold px-4 py-2 rounded-xl inline-flex items-center gap-2 ${isAvailable ? "bg-secondary text-success" : "bg-warning text-callout"}`}>
                      {isAvailable ? (
                        <>
                          <CheckCircle2 size={14} className="text-success" />
                          Ready for next project
                        </>
                      ) : (
                        <>
                          <Clock size={14} className="text-callout" />
                          Engaged conditionally
                        </>
                      )}
                    </div>
                  </div>

                  <div className="py-6 space-y-3">
                    {isOwner ? (
                      <Link href={`/dashboard/edit-contractor/${contractor.id}`} className="block">
                        <Button className="w-full h-14 rounded-xl font-bold gap-2 shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5">
                          <UserPlus size={18} />
                          Edit Profile
                        </Button>
                      </Link>
                    ) : isVendorMode ? (
                      <Link href="/dashboard/bench" className="block">
                        <Button className="w-full h-14 rounded-xl font-bold gap-2 shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5">
                          <Briefcase size={18} />
                          Go to My Bench
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        className="w-full h-14 rounded-xl font-bold gap-2 shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5"
                        onClick={handleBookClick}
                      >
                        <Send size={18} />
                        Request to Book
                      </Button>
                    )}

                    {contractor.resumeUrl ? (
                      <Button
                        variant="secondary"
                        className="w-full h-14 rounded-xl font-bold gap-2 border-2 border-border hover:bg-bg-section transition-all"
                        onClick={() => setIsResumeOpen(true)}
                      >
                        <FileText size={18} className="text-text-muted" />
                        View Full Resume (.pdf)
                      </Button>
                    ) : isOwner ? (
                      <Link href={`/dashboard/edit-contractor/${contractor.id}`} className="block">
                        <Button
                          variant="secondary"
                          className="w-full h-14 rounded-xl font-bold gap-2 border-2 border-dashed border-primary/30 text-primary hover:bg-primary/5 transition-all"
                        >
                          <FileText size={18} />
                          Upload Resume
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        variant="secondary"
                        className="w-full h-14 rounded-xl font-bold gap-2 border-2 border-border text-text-muted bg-bg-section cursor-not-allowed"
                        disabled
                      >
                        <FileText size={18} />
                        No Resume Available
                      </Button>
                    )}
                  </div>

                  {/* Quick Info */}
                  <div className="bg-bg-section border border-border rounded-xl p-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-info flex items-center justify-center text-text-secondary shrink-0">
                        <Briefcase size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">Discipline</p>
                        <p className="font-bold text-text-primary text-sm truncate">{contractor.trade}</p>
                      </div>
                    </div>

                    <div className="w-full h-px bg-border" />

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-success shrink-0">
                        <Star size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">Experience</p>
                        <p className="font-bold text-text-primary text-sm">{contractor.experienceYears} Years</p>
                      </div>
                    </div>

                    <div className="w-full h-px bg-border" />

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-text-secondary shrink-0">
                        <MapPin size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">Location</p>
                        <p className="font-bold text-text-primary text-sm truncate">{contractor.location}</p>
                      </div>
                    </div>

                    {isVendorMode && (
                      <>
                        <div className="w-full h-px bg-border" />
                        <div className="flex justify-between items-center text-sm pt-1">
                          <span className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">Visibility</span>
                          <Badge variant="default" className="text-[10px] uppercase font-bold">Public Market</Badge>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
