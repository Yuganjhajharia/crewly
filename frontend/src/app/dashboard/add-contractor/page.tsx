"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea, Autocomplete } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { TRADES, RATE_TYPES, LOCATION_PREFERENCES, AVAILABILITY_TYPES, SKILLS, LOCATIONS, CURRENCIES } from "@/constants";
import {
  UserPlus, CheckCircle, ArrowLeft, Loader2,
  ArrowRight, Briefcase, GraduationCap, MapPin,
  IndianRupee, User, Check, X, Clock, Globe,
  Calendar, FileText, Upload, Calculator
} from "lucide-react";
import Link from "next/link";
import { FileUpload } from "@/components/ui/file-upload";
import { trpc } from "@/lib/trpc/client";

const DRAFT_KEY = "crewly_add_contractor_draft";

const STEPS = [
  { id: 1, title: "Basic Info", icon: User },
  { id: 2, title: "Skills & Experience", icon: GraduationCap },
  { id: 3, title: "Rate & Location", icon: IndianRupee },
  { id: 4, title: "Profile Summary", icon: Briefcase },
];

export default function AddContractorPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [draftRestored, setDraftRestored] = useState(false);
  const [currentSecondarySkill, setCurrentSecondarySkill] = useState("");
  const [currentLocation, setCurrentLocation] = useState("");
  const [currentCert, setCurrentCert] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    trade: TRADES[0] || "Oracle Consultant",
    primarySkill: "",
    secondarySkills: [] as string[],
    experienceYears: "",
    relevantExperience: "",
    certifications: [] as string[],
    location: "",
    locationPreference: "both(offshore/onsite)" as "offshore" | "onsite" | "both(offshore/onsite)",
    specificLocations: [] as string[],
    rateType: "daily" as "hourly" | "daily" | "monthly",
    rateAmount: "",
    hourlyRate: "",
    dailyRate: "",
    monthlyRate: "",
    currency: "INR",
    availabilityType: "immediate" as "immediate" | "scheduled",
    availableFrom: "",
    bio: "",
    resumeUrl: "",
  });

  useEffect(() => {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (!saved) return;
    try {
      const { formData: savedData, step } = JSON.parse(saved);
      setFormData(savedData);
      setCurrentStep(step || 1);
      setDraftRestored(true);
    } catch {
      localStorage.removeItem(DRAFT_KEY);
    }
  }, []);

  useEffect(() => {
    if (formData.name || formData.primarySkill) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ formData, step: currentStep }));
    }
  }, [formData, currentStep]);

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setDraftRestored(false);
    setCurrentStep(1);
    setFormData({
      name: "",
      trade: TRADES[0] || "Oracle Consultant",
      primarySkill: "",
      secondarySkills: [],
      experienceYears: "",
      relevantExperience: "",
      certifications: [],
      location: "",
      locationPreference: "both(offshore/onsite)",
      specificLocations: [],
      rateType: "daily",
      rateAmount: "",
      hourlyRate: "",
      dailyRate: "",
      monthlyRate: "",
      currency: "INR",
      availabilityType: "immediate",
      availableFrom: "",
      bio: "",
      resumeUrl: "",
    });
  };

  const utils = trpc.useUtils();
  const createContractor = trpc.contractors.create.useMutation({
    onSuccess: () => {
      localStorage.removeItem(DRAFT_KEY);
      utils.contractors.getMine.invalidate();
      utils.contractors.getAll.invalidate();
      setSubmitted(true);
    },
    onError: (err) => {
      setError(err.message || "Failed to add resource");
    },
  });

  const handleChange = (field: string, value: any) => {
    if (field === "rateAmount" || field === "hourlyRate" || field === "dailyRate" || field === "monthlyRate") {
      const val = parseFloat(value);
      if (isNaN(val) || val <= 0) {
        // If clear or invalid, reset all related rate fields to empty
        setFormData(prev => ({ 
          ...prev, 
          [field]: value,
          rateAmount: field === "rateAmount" ? value : prev.rateType === field.replace("Rate", "") ? value : prev.rateAmount,
          hourlyRate: (field === "rateAmount" || field === "hourlyRate") ? value : prev.hourlyRate,
          dailyRate: (field === "rateAmount" || field === "dailyRate") ? value : prev.dailyRate,
          monthlyRate: (field === "rateAmount" || field === "monthlyRate") ? value : prev.monthlyRate
        }));
        return;
      }

      let updates: any = { [field]: value };
      
      // Update the main rateAmount to match the active rateType
      if (field === "hourlyRate" && formData.rateType === "hourly") updates.rateAmount = value;
      if (field === "dailyRate" && formData.rateType === "daily") updates.rateAmount = value;
      if (field === "monthlyRate" && formData.rateType === "monthly") updates.rateAmount = value;
      if (field === "rateAmount") {
          if (formData.rateType === "hourly") updates.hourlyRate = value;
          if (formData.rateType === "daily") updates.dailyRate = value;
          if (formData.rateType === "monthly") updates.monthlyRate = value;
      }

      // Logic for syncing: if one is changed, others update based on 8hr/20day
      if (field === "hourlyRate") {
        updates.dailyRate = Math.round(val * 8).toString();
        updates.monthlyRate = Math.round(val * 8 * 20).toString();
      } else if (field === "dailyRate") {
        updates.hourlyRate = Math.round(val / 8).toString();
        updates.monthlyRate = Math.round(val * 20).toString();
      } else if (field === "monthlyRate") {
        updates.hourlyRate = Math.round(val / (20 * 8)).toString();
        updates.dailyRate = Math.round(val / 20).toString();
      } else if (field === "rateAmount") {
          const type = formData.rateType;
          if (type === 'hourly') {
              updates.dailyRate = Math.round(val * 8).toString();
              updates.monthlyRate = Math.round(val * 8 * 20).toString();
          } else if (type === 'daily') {
              updates.hourlyRate = Math.round(val / 8).toString();
              updates.monthlyRate = Math.round(val * 20).toString();
          } else if (type === 'monthly') {
              updates.hourlyRate = Math.round(val / (20 * 8)).toString();
              updates.dailyRate = Math.round(val / 20).toString();
          }
      }

      setFormData(prev => ({ ...prev, ...updates }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  };

  const addSecondarySkill = () => {
    if (currentSecondarySkill.trim() && !formData.secondarySkills.includes(currentSecondarySkill.trim())) {
      setFormData(prev => ({ ...prev, secondarySkills: [...prev.secondarySkills, currentSecondarySkill.trim()] }));
      setCurrentSecondarySkill("");
    }
  };

  const removeSecondarySkill = (skillToRemove: string) => {
    setFormData(prev => ({ ...prev, secondarySkills: prev.secondarySkills.filter(s => s !== skillToRemove) }));
  };

  const addLocation = () => {
    if (currentLocation.trim() && !formData.specificLocations.includes(currentLocation.trim())) {
      setFormData(prev => ({ ...prev, specificLocations: [...prev.specificLocations, currentLocation.trim()] }));
      setCurrentLocation("");
    }
  };

  const removeLocation = (loc: string) => {
    setFormData(prev => ({ ...prev, specificLocations: prev.specificLocations.filter(l => l !== loc) }));
  };

  const addCert = () => {
    if (currentCert.trim() && !formData.certifications.includes(currentCert.trim())) {
      setFormData(prev => ({ ...prev, certifications: [...prev.certifications, currentCert.trim()] }));
      setCurrentCert("");
    }
  };

  const removeCert = (certToRemove: string) => {
    setFormData(prev => ({ ...prev, certifications: prev.certifications.filter(c => c !== certToRemove) }));
  };

  const getRateLabel = () => {
    switch (formData.rateType) {
      case "hourly": return "/ hr";
      case "daily": return "/ day";
      case "monthly": return "/ mo";
    }
  };

  const handleNext = () => {
    setError("");
    if (currentStep === 1) {
      if (!formData.name.trim()) return setError("Please provide a name.");
      if (!formData.primarySkill.trim()) return setError("Please provide a primary skill.");
    }
    if (currentStep === 2) {
      const exp = parseInt(formData.experienceYears);
      if (isNaN(exp) || exp < 0) return setError("Please provide valid years of total experience.");
      const relExp = parseInt(formData.relevantExperience);
      if (formData.relevantExperience && (isNaN(relExp) || relExp < 0)) return setError("Please provide valid relevant experience.");
      if (formData.relevantExperience && relExp > exp) return setError("Relevant experience cannot exceed total experience.");
    }
    if (currentStep === 3) {
      if (!formData.location.trim()) return setError("Please provide a base location.");
      const rate = parseInt(formData.rateAmount);
      if (isNaN(rate) || rate <= 0) return setError("Please provide a valid rate amount.");
      if (formData.availabilityType === "scheduled") {
        if (!formData.availableFrom) {
          return setError("Please select an available-from date.");
        }
        const today = new Date().toISOString().split('T')[0];
        if (formData.availableFrom < today) {
          return setError("Available date cannot be in the past.");
        }
      }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setError("");
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError("");

    if (!formData.resumeUrl) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return setError("Please upload a resume to continue.");
    }
    if (!formData.bio.trim()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return setError("Please provide a short bio to complete the profile.");
    }

    // Sanitize numeric inputs before mutation
    const exp = parseInt(formData.experienceYears) || 0;
    const relExp = parseInt(formData.relevantExperience);
    const amount = parseInt(formData.rateAmount) || 0;
    const hourly = parseInt(formData.hourlyRate);
    const daily = parseInt(formData.dailyRate);
    const monthly = parseInt(formData.monthlyRate);

    createContractor.mutate({
      name: formData.name,
      trade: formData.trade,
      primarySkill: formData.primarySkill,
      secondarySkills: formData.secondarySkills,
      experienceYears: exp,
      relevantExperience: isNaN(relExp) ? undefined : relExp,
      location: formData.location,
      locationPreference: formData.locationPreference,
      specificLocations: formData.specificLocations,
      rateType: formData.rateType,
      rateAmount: amount,
      hourlyRate: isNaN(hourly) ? undefined : hourly,
      dailyRate: isNaN(daily) ? undefined : daily,
      monthlyRate: isNaN(monthly) ? undefined : monthly,
      currency: formData.currency,
      availabilityType: formData.availabilityType,
      availableFrom: formData.availabilityType === "scheduled" ? (formData.availableFrom || undefined) : undefined,
      bio: formData.bio,
      resumeUrl: formData.resumeUrl,
    });
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto py-16 animate-in fade-in zoom-in slide-in-from-bottom-8 duration-700">
        <Card className="p-12 text-center border-0 shadow-[0_20px_60px_rgb(0,0,0,0.08)] relative overflow-hidden bg-white">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-secondary/30 rounded-full blur-[100px] -mr-40 -mt-40" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -ml-20 -mb-20" />

          <div className="relative z-10 flex flex-col items-center">
            <div className="w-28 h-28 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl relative backdrop-blur-sm bg-primary border-4 border-white">
              <div className="absolute inset-0 rounded-full border border-primary/30 animate-ping opacity-20"></div>
              <CheckCircle size={56} className="text-white drop-shadow-md" strokeWidth={2.5} />
            </div>

            <h2 className="text-4xl font-black text-text-primary tracking-tight mb-4">
              Onboarding Complete
            </h2>
            <p className="text-lg text-text-secondary mb-12 max-w-md mx-auto leading-relaxed">
              <span className="font-bold text-text-primary mr-1">{formData.name}</span>
              is now actively listed on your bench and is visible to verified marketplace clients.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-sm">
              <Link href="/dashboard/bench" className="w-full">
                <Button className="w-full h-14 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all font-bold text-base hover:-translate-y-0.5">
                  View My Bench
                </Button>
              </Link>
              <Button
                variant="secondary"
                className="w-full h-14 bg-white/50 border-2 border-border/50 hover:bg-bg-main hover:border-primary/30 font-bold transition-all"
                onClick={() => {
                  setSubmitted(false);
                  setCurrentStep(1);
                  setFormData({
                    name: "",
                    trade: TRADES[0] || "Oracle Consultant",
                    primarySkill: "",
                    secondarySkills: [],
                    experienceYears: "",
                    relevantExperience: "",
                    certifications: [],
                    location: "",
                    locationPreference: "both(offshore/onsite)",
                    specificLocations: [],
                    rateType: "daily",
                    rateAmount: "",
                    hourlyRate: "",
                    dailyRate: "",
                    monthlyRate: "",
                    currency: "INR",
                    availabilityType: "immediate",
                    availableFrom: "",
                    bio: "",
                    resumeUrl: "",
                  });
                }}
              >
                Add Another
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <Link
        href="/dashboard/bench"
        className="inline-flex items-center gap-2 text-sm font-semibold text-text-secondary hover:text-primary transition-colors hover:-translate-x-1 duration-300"
      >
        <ArrowLeft size={16} /> Back to Bench
      </Link>

      {draftRestored && (
        <div className="flex items-center justify-between bg-warning border border-border text-text-primary text-sm px-4 py-3 rounded-xl animate-in fade-in slide-in-from-top-2">
          <p className="font-medium">Draft restored — continuing from where you left off.</p>
          <button
            type="button"
            onClick={clearDraft}
            className="ml-4 text-xs font-bold underline underline-offset-2 hover:text-callout shrink-0"
          >
            Start fresh
          </button>
        </div>
      )}

      <div className="bg-white rounded-t-2xl shadow-sm border border-border p-6 sm:p-8 relative">
        {/* Progress Bar Background */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-border/50">
          <div
            className="h-full bg-gradient-to-r from-primary/80 to-primary transition-all duration-500 ease-in-out"
            style={{ width: `${(currentStep / STEPS.length) * 100}%` }}
          />
        </div>

        <div className="flex items-center gap-4 mb-8 pt-4">
          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center shrink-0">
            <UserPlus size={28} className="text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-text-primary tracking-tight">
              Onboard Resource
            </h1>
            <p className="text-text-secondary mt-1">
              Add a new professional to your agency's bench.
            </p>
          </div>
        </div>

        {/* Wizard Steps Navigation */}
        <div className="flex justify-between relative mb-12 mt-4 px-4 sm:px-12">
          {/* Connecting Line */}
          <div className="absolute top-1/2 left-8 sm:left-16 right-8 sm:right-16 h-1 bg-border/50 -translate-y-1/2 z-0 rounded-full" />

          {STEPS.map((step) => {
            const isCompleted = currentStep > step.id;
            const isCurrent = currentStep === step.id;
            return (
              <div key={step.id} className="relative z-10 flex flex-col items-center gap-3 bg-white px-2 transition-transform duration-300" style={{ transform: isCurrent ? 'scale(1.05)' : 'scale(1)' }}>
                {isCurrent && (
                  <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full scale-150 -z-10 animate-pulse" />
                )}

                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 shadow-sm transition-all duration-500 ${isCompleted ? 'bg-primary border-primary text-white shadow-primary/20' :
                  isCurrent ? 'bg-white border-primary text-primary shadow-xl shadow-primary/10' :
                    'bg-bg-section border-border text-text-muted shadow-none'
                  }`}>
                  {isCompleted ? <Check size={20} strokeWidth={3} className="animate-in zoom-in duration-300" /> : <step.icon size={20} strokeWidth={isCurrent ? 2.5 : 2} />}
                </div>

                <span className={`absolute -bottom-6 whitespace-nowrap text-[10px] font-black uppercase tracking-widest hidden sm:block transition-colors duration-300 ${isCurrent ? 'text-primary' : isCompleted ? 'text-text-primary' : 'text-text-muted/70'
                  }`}>
                  {step.title}
                </span>
              </div>
            )
          })}
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-error border border-border text-text-primary text-sm px-4 py-3 rounded-xl mb-6 flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
            <X size={18} className="shrink-0 mt-0.5" />
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* Form Content */}
        <div className="min-h-[300px]">
          {/* STEP 1: Basic Info */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
              <h3 className="text-lg font-bold text-text-primary flex items-center gap-2 mb-2">
                <User size={20} className="text-primary" />
                Basic Details
              </h3>

              <Input
                label="Resource Full Name"
                placeholder="e.g. Rajesh Sharma"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                required
              />

              <Autocomplete
                label="Primary Trade / Category"
                placeholder="Select or type a trade..."
                options={TRADES}
                value={formData.trade}
                onSelect={(val) => handleChange("trade", val)}
                required
              />

              <Autocomplete
                label="Primary Skill"
                placeholder="Select or type a skill..."
                options={SKILLS}
                value={formData.primarySkill}
                onSelect={(val) => handleChange("primarySkill", val)}
                required
              />
            </div>
          )}

          {/* STEP 2: Skills & Experience */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
              <h3 className="text-lg font-bold text-text-primary flex items-center gap-2 mb-2">
                <GraduationCap size={20} className="text-primary" />
                Skills & Experience
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Total Experience (Years)"
                  type="number"
                  placeholder="e.g. 12"
                  value={formData.experienceYears}
                  onChange={(e) => handleChange("experienceYears", e.target.value)}
                  required
                />
                <Input
                  label="Relevant Experience (Years)"
                  type="number"
                  placeholder="e.g. 8 (mapped to primary skill)"
                  value={formData.relevantExperience}
                  onChange={(e) => handleChange("relevantExperience", e.target.value)}
                />
              </div>
              <p className="text-xs text-text-muted -mt-3">
                Relevant experience should map to the primary skill. E.g., if total is 12 years but 8 in Oracle Fusion, relevant = 8.
              </p>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-text-primary">Secondary Skills</label>
                <div className="flex gap-2">
                  <Autocomplete
                    className="flex-1"
                    placeholder="Select or type secondary skills..."
                    options={SKILLS}
                    value={currentSecondarySkill}
                    onSelect={(val) => setCurrentSecondarySkill(val)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSecondarySkill())}
                  />
                  <Button type="button" variant="secondary" onClick={addSecondarySkill}>Add</Button>
                </div>
                {formData.secondarySkills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3 pt-2">
                    {formData.secondarySkills.map(skill => (
                      <Badge key={skill} variant="default" className="text-xs py-1 px-3 flex items-center gap-1.5 font-medium">
                        {skill}
                        <button type="button" onClick={() => removeSecondarySkill(skill)} className="hover:text-callout focus:outline-none">
                          <X size={12} />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-2 border-t border-border/50">
                <label className="block text-sm font-semibold text-text-primary">Certifications (Optional)</label>
                <div className="flex gap-2">
                  <Input
                    className="flex-1"
                    placeholder="e.g. AWS Solutions Architect, PMP, Oracle Certified"
                    value={currentCert}
                    onChange={(e) => setCurrentCert(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCert())}
                  />
                  <Button type="button" variant="secondary" onClick={addCert}>Add</Button>
                </div>
                {formData.certifications.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3 pt-2">
                    {formData.certifications.map(cert => (
                      <Badge key={cert} className="bg-bg-section text-text-secondary border-border hover:bg-bg-section text-xs py-1 px-3 flex items-center gap-1.5 font-medium">
                        {cert}
                        <button type="button" onClick={() => removeCert(cert)} className="hover:text-text-primary focus:outline-none">
                          <X size={12} />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: Rate, Location & Availability */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
              <h3 className="text-lg font-bold text-text-primary flex items-center gap-2 mb-2">
                <MapPin size={20} className="text-primary" />
                Rate, Location & Availability
              </h3>

              {/* Rate Section */}
              <div className="bg-bg-section/50 rounded-xl p-5 border border-border/50 space-y-4">
                <h4 className="text-sm font-bold text-text-primary flex items-center gap-2">
                  <IndianRupee size={16} className="text-primary" /> Pricing
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Select
                    label="Currency"
                    options={CURRENCIES.map(c => ({ value: c.value, label: c.label }))}
                    value={formData.currency}
                    onChange={(e) => handleChange("currency", e.target.value)}
                    required
                  />
                  <Select
                    label="Rate Type"
                    options={RATE_TYPES.map(r => ({ value: r.value, label: r.label }))}
                    value={formData.rateType}
                    onChange={(e) => handleChange("rateType", e.target.value)}
                    required
                  />
                  <Input
                    label={`Rate Amount (${CURRENCIES.find(c => c.value === formData.currency)?.symbol ?? formData.currency} / ${formData.rateType})`}
                    type="number"
                    placeholder={formData.rateType === "hourly" ? "e.g. 1500" : formData.rateType === "daily" ? "e.g. 8000" : "e.g. 180000"}
                    value={formData.rateAmount}
                    onChange={(e) => handleChange("rateAmount", e.target.value)}
                    required
                  />
                </div>

                {/* Interactive Pricing Breakdown */}
                <div className="pt-4 border-t border-border/40 animate-in fade-in slide-in-from-top-2 duration-300">
                  <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Calculator size={12} className="text-primary" /> Multi-engagement pricing
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { label: 'Hourly', field: 'hourlyRate', icon: Clock },
                      { label: 'Daily', field: 'dailyRate', icon: Briefcase },
                      { label: 'Monthly', field: 'monthlyRate', icon: Calendar }
                    ].map((rate) => {
                      const isActive = formData.rateType.toLowerCase() === rate.label.toLowerCase();
                      return (
                        <div 
                          key={rate.label} 
                          className={`p-3 rounded-xl border transition-all relative ${
                            isActive 
                              ? 'bg-primary/5 border-primary/30 ring-1 ring-primary/10 shadow-sm' 
                              : 'bg-white border-border/60 hover:border-primary/20'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-1.5">
                              <div className={`p-1 rounded-md ${isActive ? 'bg-primary text-white' : 'bg-bg-section text-text-muted'}`}>
                                <rate.icon size={10} />
                              </div>
                              <span className="text-[9px] font-black text-text-muted uppercase tracking-tighter">{rate.label}</span>
                            </div>
                            {isActive && (
                              <div className="text-[8px] bg-primary/20 text-primary px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">Base</div>
                            )}
                          </div>
                          
                          <div className="relative group">
                            <span className="absolute left-0 top-1/2 -translate-y-1/2 text-text-muted font-bold text-xs pl-2">{CURRENCIES.find(c => c.value === formData.currency)?.symbol ?? formData.currency}</span>
                            <input
                              type="number"
                              className="w-full bg-transparent border-none p-0 pl-5 text-sm font-black text-text-primary focus:ring-0 focus:outline-none placeholder:text-text-muted/30"
                              placeholder="0"
                              value={formData[rate.field as keyof typeof formData]}
                              onChange={(e) => {
                                // If this is the active type, also update rateAmount
                                if (isActive) handleChange("rateAmount", e.target.value);
                                handleChange(rate.field, e.target.value);
                              }}
                            />
                            <div className="absolute right-0 bottom-0 w-full h-[1px] bg-border/20 scale-x-0 group-focus-within:scale-x-100 transition-transform origin-left bg-primary"></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  <p className="mt-3 text-[10px] text-text-muted italic leading-relaxed flex items-start gap-1.5">
                    <span className="text-primary font-bold">INFO:</span>
                    Entering any rate auto-syncs the others (8h/day, 20d/mo). You can manually override any values.
                  </p>
                </div>
              </div>

              {/* Location Section */}
              <div className="bg-bg-section/50 rounded-xl p-5 border border-border/50 space-y-4">
                <h4 className="text-sm font-bold text-text-primary flex items-center gap-2">
                  <Globe size={16} className="text-primary" /> Location
                </h4>
                <Autocomplete
                  label="Base Location"
                  placeholder="Select or type a location..."
                  options={LOCATIONS}
                  value={formData.location}
                  onSelect={(val) => handleChange("location", val)}
                  required
                />

                <Select
                  label="Location Preference"
                  options={LOCATION_PREFERENCES.map(l => ({ value: l.value, label: l.label }))}
                  value={formData.locationPreference}
                  onChange={(e) => handleChange("locationPreference", e.target.value)}
                  required
                />

                {formData.locationPreference === "onsite" && (
                  <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                    <label className="block text-sm font-semibold text-text-primary">Open for Locations</label>
                    <div className="flex gap-2">
                      <Autocomplete
                        className="flex-1"
                        placeholder="Select or type specific locations..."
                        options={LOCATIONS}
                        value={currentLocation}
                        onSelect={(val) => setCurrentLocation(val)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLocation())}
                      />
                      <Button type="button" variant="secondary" onClick={addLocation}>Add</Button>
                    </div>
                    {formData.specificLocations.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {formData.specificLocations.map(loc => (
                          <Badge key={loc} variant="default" className="text-xs py-1 px-3 flex items-center gap-1.5 font-medium">
                            <MapPin size={10} /> {loc}
                            <button type="button" onClick={() => removeLocation(loc)} className="hover:text-callout focus:outline-none">
                              <X size={12} />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Availability Section */}
              <div className="bg-bg-section/50 rounded-xl p-5 border border-border/50 space-y-4">
                <h4 className="text-sm font-bold text-text-primary flex items-center gap-2">
                  <Clock size={16} className="text-primary" /> Availability
                </h4>

                <div className="grid grid-cols-2 gap-3">
                  {AVAILABILITY_TYPES.map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => handleChange("availabilityType", type.value)}
                      className={`p-4 rounded-xl border-2 text-left transition-all duration-300 ${formData.availabilityType === type.value
                        ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                        : 'border-border bg-white hover:border-primary/30'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${formData.availabilityType === type.value
                          ? 'bg-primary text-white'
                          : 'bg-bg-section text-text-muted'
                          }`}>
                          {type.value === "immediate"
                            ? <Check size={16} />
                            : <Calendar size={16} />
                          }
                        </div>
                        <div>
                          <div className="text-sm font-bold text-text-primary">{type.value === "immediate" ? "Immediate" : "Scheduled"}</div>
                          <div className="text-[10px] text-text-muted font-medium mt-0.5">
                            {type.value === "immediate" ? "Available right now" : "Set a future date"}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                {formData.availabilityType === "scheduled" && (
                  <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <Input
                      label="Available From"
                      type="date"
                      min={new Date().toISOString().split('T')[0]} // Prevents past dates
                      max="2999-12-31" // Restricts year
                      value={formData.availableFrom}
                      onChange={(e) => {
                        let val = e.target.value;
                        if (val) {
                          const parts = val.split('-');
                          if (parts[0] && parts[0].length > 4) {
                            parts[0] = parts[0].substring(0, 4);
                            val = parts.join('-');
                          }
                        }
                        handleChange("availableFrom", val);
                      }}
                      required
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: Profile Summary */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
              <h3 className="text-lg font-bold text-text-primary flex items-center gap-2 mb-2">
                <Briefcase size={20} className="text-primary" />
                Profile Summary
              </h3>

              {/* Summary Card */}
              <div className="bg-bg-section/50 rounded-xl p-5 border border-border space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-lg font-bold text-text-primary">{formData.name}</h4>
                    <p className="text-xs font-bold text-primary uppercase tracking-wider mt-0.5">{formData.trade}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-text-primary">{CURRENCIES.find(c => c.value === formData.currency)?.symbol ?? formData.currency}{parseInt(formData.rateAmount).toLocaleString('en-IN')}</p>
                    <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{getRateLabel()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2 text-text-secondary">
                    <GraduationCap size={14} className="text-primary/60" />
                    <span><strong>{formData.experienceYears}</strong> yrs total{formData.relevantExperience && `, ${formData.relevantExperience} yrs relevant`}</span>
                  </div>
                  <div className="flex items-center gap-2 text-text-secondary">
                    <MapPin size={14} className="text-primary/60" />
                    <span>{formData.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-text-secondary">
                    <Globe size={14} className="text-primary/60" />
                    <span className="capitalize">{formData.locationPreference === "both(offshore/onsite)" ? "Both (Onsite, Offshore)" : formData.locationPreference}</span>
                  </div>
                  <div className="flex items-center gap-2 text-text-secondary">
                    <Clock size={14} className="text-primary/60" />
                    <span>{formData.availabilityType === "immediate" ? "Available Immediately" : `From ${formData.availableFrom}`}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-border/50">
                  <p className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Primary Skill</p>
                  <Badge variant="default" className="text-xs py-1 px-3 font-bold">{formData.primarySkill}</Badge>
                </div>

                {formData.secondarySkills.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2">Secondary Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {formData.secondarySkills.map(s => (
                        <span key={s} className="px-2.5 py-1 bg-white border border-border shadow-sm rounded-md text-[10px] font-semibold text-text-primary">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <FileUpload
                  label="Resume (Required)"
                  onUpload={(url) => handleChange("resumeUrl", url)}
                  required={true}
                  value={formData.resumeUrl}
                />

                <div>
                  <Textarea
                    label="Short Professional Bio"
                    placeholder="Briefly describe their specialties, work ethic, and ideal projects..."
                    rows={5}
                    value={formData.bio}
                    onChange={(e) => handleChange("bio", e.target.value)}
                    required
                  />
                  <p className="text-xs font-medium text-text-muted mt-1">This bio will be shown to clients viewing their profile in the marketplace.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="bg-bg-section/70 rounded-b-2xl border-x border-b border-border p-6 flex items-center justify-between">
        {currentStep > 1 ? (
          <Button type="button" variant="ghost" onClick={handleBack} className="gap-2 text-text-secondary hover:text-text-primary">
            <ArrowLeft size={16} /> Previous
          </Button>
        ) : (
          <div /> // Spacer
        )}

        {currentStep < STEPS.length ? (
          <Button type="button" onClick={handleNext} className="gap-2 px-8">
            Continue <ArrowRight size={16} />
          </Button>
        ) : (
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={createContractor.isPending}
            className="gap-2 px-8 shadow-sm hover:shadow-md transition-shadow"
          >
            {createContractor.isPending ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
            {createContractor.isPending ? "Onboarding..." : "Publish Profile"}
          </Button>
        )}
      </div>

    </div>
  );
}
