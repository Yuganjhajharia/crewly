"use client";

import { useParams, useRouter, usePathname, useSearchParams } from "next/navigation";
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
  const [selectedRate, setSelectedRate] = useState<string | null>(null);

  const handleBookClick = () => {
    const rateParam = selectedRate ? `?rateType=${selectedRate}` : '';
    if (user) {
      router.push(`${basePath}/book/${contractorId}${rateParam}`);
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
        <Card className="text-center py-16 px-8 max-w-lg w-full shadow-lg rounded-[24px] border-0">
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
            <Button variant="secondary" className="h-12 px-8 rounded-full border-2 border-border shadow-sm hover:bg-bg-section transition-colors">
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
          <div className="bg-white rounded-[24px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] max-w-md w-full p-8 animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setShowAuthModal(false)} className="absolute top-5 right-5 text-text-muted hover:text-text-primary transition-colors bg-bg-main p-2 rounded-full">
              <X size={20} />
            </button>
            <div className="text-center mb-8 mt-2">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 shrink-0">
                <LogIn size={32} className="text-primary" />
              </div>
              <h3 className="text-2xl font-black text-text-primary mb-3 tracking-tight">Sign in to hire</h3>
              <p className="text-[15px] text-text-secondary leading-relaxed">
                Create an account or sign in to request a booking for <span className="font-bold text-text-primary">{contractor.name}</span>.
              </p>
            </div>
            <div className="space-y-3">
              <Link href="/login" className="block">
                <Button className="w-full gap-2 h-14 rounded-xl text-[15px] font-bold shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5">
                  <LogIn size={18} />
                  Sign In to Continue
                </Button>
              </Link>
              <Link href="/signup" className="block">
                <Button variant="secondary" className="w-full gap-2 h-14 rounded-xl text-[15px] font-bold border-2 border-border hover:bg-bg-section transition-colors">
                  <UserPlus size={18} />
                  Create Free Account
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Page Content */}
      <div className="min-h-screen bg-[#F8FAFC] pb-24">
        
        {/* Cover Header */}
        <div className="h-48 md:h-64 bg-gradient-to-r from-slate-900 to-slate-800 w-full relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute top-12 left-10 w-64 h-64 bg-brand/10 rounded-full blur-3xl" />
          
          <div className="max-w-[1100px] mx-auto px-4 md:px-8 h-full relative z-10 pt-6">
            <Link
              href={backLink}
              className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white transition-colors bg-black/20 hover:bg-black/40 py-2 px-4 rounded-full backdrop-blur-md border border-white/10 w-fit"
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
              <Card className="p-6 md:p-8 rounded-[24px] shadow-sm border-0 border-b-4 border-b-border bg-white">
                <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                  
                  <div className="w-28 h-28 md:w-32 md:h-32 bg-gradient-to-br from-indigo-50 to-blue-50 border-4 border-white shadow-lg rounded-[28px] overflow-hidden flex items-center justify-center shrink-0 -mt-16 sm:mt-0">
                    {/* fallback image placeholder until real images feature */}
                    <span className="text-3xl md:text-4xl font-black text-indigo-300">
                      {initials}
                    </span>
                  </div>

                  <div className="flex-1 pt-2 sm:pt-0">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight capitalize">
                        {contractor.name}
                      </h1>
                      
                      <Badge variant={isAvailable ? "available" : "assigned"} className="px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full shadow-sm">
                        {isAvailable ? (
                          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Available Now</span>
                        ) : (
                          contractor.availabilityType === 'scheduled' && contractor.availableFrom 
                            ? "Available " + formatDate(contractor.availableFrom) 
                            : "On Assignment"
                        )}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-2 mb-4">
                      <Briefcase size={18} className="text-primary" />
                      <span className="text-lg font-medium text-slate-700">{contractor.trade}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-medium text-slate-500">
                      <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                        <MapPin size={16} className="text-slate-400" />
                        {contractor.location}
                      </div>
                      <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                        <Clock size={16} className="text-slate-400" />
                        {contractor.experienceYears}y total exp.
                      </div>
                      {contractor.relevantExperience !== undefined && contractor.relevantExperience !== null && (
                        <div className="flex items-center gap-1.5 bg-blue-50/50 text-blue-700 px-3 py-1.5 rounded-lg border border-blue-100/50">
                          <Star size={14} className="text-blue-500" />
                          {contractor.relevantExperience}y relevant
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-lg border border-amber-100/50">
                        <Star size={16} className="fill-amber-400 text-amber-500" />
                        {mockRating} ({mockJobs} jobs)
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              {contractor.bio && (
                <Card className="p-6 md:p-8 rounded-[24px] shadow-sm border-0 bg-white">
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <UserPlus size={20} className="text-primary" />
                    Professional Summary
                  </h3>
                  <div className="prose prose-slate max-w-none text-[15px] leading-relaxed text-slate-600 bg-slate-50/50 p-5 rounded-2xl border border-slate-100 whitespace-pre-wrap">
                    {contractor.bio}
                  </div>
                </Card>
              )}

              {/* Skills Section */}
              {(contractor.primarySkill || (contractor.secondarySkills && contractor.secondarySkills.length > 0)) && (
                <Card className="p-6 md:p-8 rounded-[24px] shadow-sm border-0 bg-white">
                  <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                    <Zap size={20} className="text-amber-500" />
                    Verified Skills
                  </h3>
                  
                  <div className="space-y-6">
                    {contractor.primarySkill && (
                      <div>
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                           Core Expertise
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {[contractor.primarySkill].filter(Boolean).map((skill) => (
                            <div key={skill} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium shadow-sm transition-transform hover:-translate-y-0.5">
                              <ShieldCheck size={14} className="text-brand" />
                              {skill}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {contractor.secondarySkills && contractor.secondarySkills.length > 0 && (
                      <div className="pt-2">
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
                          Familiar With
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(contractor.secondarySkills || []).map((skill: string) => (
                            <span key={skill} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-sm font-medium hover:bg-slate-200 transition-colors cursor-default">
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
              
              <Card className="p-1 md:p-1.5 rounded-[28px] shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-slate-200/50 bg-white/80 backdrop-blur-xl sticky top-24 overflow-hidden">
                <div className="bg-white rounded-[22px] p-6 md:p-7">
                  <div className="text-center pb-7 border-b border-slate-100">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-100 text-slate-500 text-[10px] font-bold tracking-widest uppercase mb-6">
                      Pricing Summary
                    </div>
                    
                    <div className="grid grid-cols-1 gap-2.5">
                      {[
                        { id: 'hourly', label: 'Hourly', value: contractor.hourlyRate || ((contractor.rateType || 'hourly') === 'hourly' ? (contractor.rateAmount || 0) : ((contractor.rateType || 'daily') === 'daily' ? (contractor.rateAmount || 0) / 8 : (contractor.rateAmount || 0) / 160)), icon: Clock },
                        { id: 'daily', label: 'Daily', value: contractor.dailyRate || ((contractor.rateType || 'daily') === 'daily' ? (contractor.rateAmount || 0) : ((contractor.rateType || 'hourly') === 'hourly' ? (contractor.rateAmount || 0) * 8 : (contractor.rateAmount || 0) / 20)), icon: Briefcase },
                        { id: 'monthly', label: 'Monthly', value: contractor.monthlyRate || ((contractor.rateType || 'monthly') === 'monthly' ? (contractor.rateAmount || 0) : ((contractor.rateType || 'daily') === 'daily' ? (contractor.rateAmount || 0) * 20 : (contractor.rateAmount || 0) * 160)), icon: Calendar }
                      ].map((rate) => {
                        const isMain = (selectedRate || contractor.rateType || 'daily').toLowerCase() === rate.id;
                        return (
                          <div 
                            key={rate.id} 
                            onClick={() => setSelectedRate(rate.id)}
                            className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer hover:border-slate-300 ${isMain ? 'bg-slate-900 border-slate-900 shadow-md shadow-slate-900/10' : 'bg-slate-50 border-slate-100'}`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div className={`p-1.5 rounded-lg transition-colors ${isMain ? 'bg-white/10 text-white' : 'bg-white text-slate-400 border border-slate-100 shadow-sm'}`}>
                                <rate.icon size={14} />
                              </div>
                              <span className={`text-[10px] font-bold uppercase tracking-wider transition-colors ${isMain ? 'text-white/70' : 'text-slate-400'}`}>{rate.label}</span>
                            </div>
                            <div className="flex items-baseline gap-0.5">
                              <span className={`text-xs font-bold transition-colors ${isMain ? 'text-white/60' : 'text-slate-400'}`}>₹</span>
                              <span className={`text-base font-black tracking-tight transition-colors ${isMain ? 'text-white' : 'text-slate-900'}`}>
                                {Math.round(rate.value).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className={`mt-6 text-[11px] font-bold px-4 py-2 rounded-xl inline-flex items-center gap-2 ${isAvailable ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/20" : "bg-amber-50 text-amber-700 ring-1 ring-amber-500/20"}`}>
                      {isAvailable ? (
                        <>
                          <CheckCircle2 size={14} className="text-emerald-500" />
                          Ready for next project
                        </>
                      ) : (
                        <>
                          <Clock size={14} className="text-amber-500" />
                          Engaged conditionally
                        </>
                      )}
                    </div>
                  </div>

                  <div className="py-7 space-y-3.5">
                    {isOwner ? (
                      <Link href={`/dashboard/edit-contractor/${contractor.id}`} className="block">
                        <Button className="w-full h-14 rounded-xl text-[15px] font-bold gap-2 bg-slate-900 text-white hover:bg-slate-800 shadow-md shadow-slate-900/10 hover:shadow-lg transition-all hover:-translate-y-0.5">
                          <UserPlus size={18} />
                          Edit Profile
                        </Button>
                      </Link>
                    ) : isVendorMode ? (
                      <Link href="/dashboard/bench" className="block">
                        <Button className="w-full h-14 rounded-xl text-[15px] font-bold gap-2 bg-slate-900 text-white hover:bg-slate-800 shadow-md shadow-slate-900/10 hover:shadow-lg transition-all hover:-translate-y-0.5">
                          <Briefcase size={18} />
                          Go to My Bench
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        className="w-full h-14 rounded-xl text-[15px] font-bold gap-2 bg-slate-900 text-white hover:bg-slate-800 shadow-md shadow-slate-900/10 hover:shadow-lg transition-all hover:-translate-y-0.5"
                        onClick={handleBookClick}
                      >
                        <Send size={18} />
                        Request to Book
                      </Button>
                    )}

                    {contractor.resumeUrl ? (
                      <Button
                        className="w-full h-14 rounded-xl text-[15px] font-bold gap-2 border-2 text-slate-700 hover:text-slate-900 hover:bg-slate-50 bg-white transition-all"
                        onClick={() => setIsResumeOpen(true)}
                      >
                        <FileText size={18} className="text-blue-500" />
                        View Full Resume (.pdf)
                      </Button>
                    ) : isOwner ? (
                      <Link href={`/dashboard/edit-contractor/${contractor.id}`} className="block">
                        <Button
                          className="w-full h-14 rounded-xl text-[15px] font-bold gap-2 border-2 border-dashed border-primary/30 text-primary hover:bg-primary/5 bg-white transition-all"
                        >
                          <FileText size={18} />
                          Upload Resume
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        className="w-full h-14 rounded-xl text-[15px] font-bold gap-2 border-2 text-slate-400 bg-slate-50 cursor-not-allowed"
                        disabled
                      >
                        <FileText size={18} />
                        No Resume Available
                      </Button>
                    )}
                  </div>

                  {/* Quick Info summary at bottom of card */}
                  <div className="bg-gradient-to-b from-slate-50 to-white border border-slate-100 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                        <Briefcase size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Discipline</p>
                        <p className="font-bold text-slate-700 text-sm truncate">{contractor.trade}</p>
                      </div>
                    </div>
                    
                    <div className="w-full h-px bg-slate-100" />
                    
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                        <Star size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Experience</p>
                        <p className="font-bold text-slate-700 text-sm">{contractor.experienceYears} Years</p>
                      </div>
                    </div>

                    <div className="w-full h-px bg-slate-100" />

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 shrink-0">
                        <MapPin size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Geography</p>
                        <p className="font-bold text-slate-700 text-sm truncate">{contractor.location}</p>
                      </div>
                    </div>

                    {isVendorMode && (
                      <>
                        <div className="w-full h-px bg-slate-100" />
                        <div className="flex justify-between items-center text-sm pt-1">
                          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Visibility</span>
                          <Badge variant="default" className="text-[10px] uppercase font-bold text-slate-600 border-slate-200 bg-white">Public Market</Badge>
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
