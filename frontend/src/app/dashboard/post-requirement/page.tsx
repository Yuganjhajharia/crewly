"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { RATE_TYPES, LOCATION_PREFERENCES } from "@/constants";
import {
  FilePlus, CheckCircle, ArrowLeft, Loader2,
  ArrowRight, Briefcase, GraduationCap, MapPin,
  IndianRupee, Check, X, Clock, Globe,
  FileText, Building, Users, Eye, Network
} from "lucide-react";
import Link from "next/link";
import { trpc } from "@/lib/trpc/client";

const STEPS = [
  { id: 1, title: "Job Details", icon: Briefcase },
  { id: 2, title: "Skills & Scope", icon: GraduationCap },
  { id: 3, title: "Budget & Rules", icon: IndianRupee },
  { id: 4, title: "Final Review", icon: Eye },
];

export default function PostRequirementPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [currentSkill, setCurrentSkill] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    skillsRequired: [] as string[],
    experienceMin: "",
    experienceMax: "",
    description: "",
    maxBudget: "",
    budgetRateType: "monthly" as "hourly" | "daily" | "monthly",
    workMode: "both(offshore/onsite)" as "offshore" | "onsite" | "both(offshore/onsite)",
    targetLocation: "",
    tenure: "",
    startDate: "",
    endDate: "",
    headcount: "1",
    visibility: "global" as "global" | "anonymous" | "network",
  });

  const utils = trpc.useUtils();
  const { data: myConnections = [] } = trpc.connections.getMyConnections.useQuery();
  const networkSize = myConnections.length;

  const createRequirement = trpc.requirements.create.useMutation({
    onSuccess: () => {
      utils.requirements.getMine.invalidate();
      utils.requirements.getAll.invalidate();
      setSubmitted(true);
    },
    onError: (err) => {
      setError(err.message || "Failed to post requirement");
    },
  });

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddSkill = () => {
    if (currentSkill.trim() && !formData.skillsRequired.includes(currentSkill.trim())) {
      setFormData((prev) => ({
        ...prev,
        skillsRequired: [...prev.skillsRequired, currentSkill.trim()],
      }));
      setCurrentSkill("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      skillsRequired: prev.skillsRequired.filter((skill) => skill !== skillToRemove),
    }));
  };

  const handleNext = () => {
    setError("");
    if (currentStep === 1) {
      if (!formData.title) {
        setError("Title is required");
        return;
      }
      if (!formData.headcount || parseInt(formData.headcount) < 1) {
        setError("Valid headcount is required");
        return;
      }
      const today = new Date().toISOString().split('T')[0];
      if (formData.startDate && formData.startDate < today) {
        setError("Start date cannot be in the past.");
        return;
      }
      if (formData.endDate && formData.endDate < today) {
        setError("End date cannot be in the past.");
        return;
      }
      if (formData.startDate && formData.endDate && formData.startDate > formData.endDate) {
        setError("End date must be after the start date.");
        return;
      }
    } else if (currentStep === 2) {
      if (formData.skillsRequired.length === 0) {
        setError("At least one required skill must be added");
        return;
      }
    } else if (currentStep === 3) {
      if (!formData.maxBudget) {
        setError("Budget is required");
        return;
      }
    }

    if (currentStep < 4) {
      setCurrentStep((p) => p + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((p) => p - 1);
      setError("");
    }
  };

  const handleSubmit = () => {
    setError("");
    if (formData.skillsRequired.length === 0) {
      setError("Please add at least one required skill.");
      return;
    }

    createRequirement.mutate({
      title: formData.title,
      skillsRequired: formData.skillsRequired,
      experienceMin: formData.experienceMin ? parseInt(formData.experienceMin) : undefined,
      experienceMax: formData.experienceMax ? parseInt(formData.experienceMax) : undefined,
      maxBudget: formData.maxBudget ? parseInt(formData.maxBudget) : undefined,
      budgetRateType: formData.budgetRateType,
      workMode: formData.workMode,
      targetLocation: formData.targetLocation,
      tenure: formData.tenure,
      startDate: formData.startDate || undefined,
      endDate: formData.endDate || undefined,
      headcount: parseInt(formData.headcount),
      visibility: formData.visibility,
      description: formData.description,
    });
  };

  if (submitted) {
    return (
      <div className="max-w-3xl mx-auto py-12 px-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <Card className="text-center py-16 px-8 bg-white border-0 shadow-xl overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-400 to-teal-500"></div>
          <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6 relative">
            <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-20"></div>
            <CheckCircle size={48} className="text-emerald-500" />
          </div>
          <h2 className="text-3xl font-black tracking-tight text-text-primary mb-3">
            Requirement Posted!
          </h2>
          <p className="text-lg text-text-secondary mb-8 max-w-lg mx-auto">
            Your posting is now live. Vendors can review your requirements and propose matches from their bench.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/dashboard/my-requirements">
              <Button size="lg" className="w-full sm:w-auto h-12 px-8 text-base font-bold shadow-md">
                <Briefcase size={18} className="mr-2" />
                View My Requirements
              </Button>
            </Link>
            <Button
              size="lg"
              variant="secondary"
              className="w-full sm:w-auto h-12 px-8 text-base font-bold"
              onClick={() => {
                setFormData({
                  title: "", skillsRequired: [], experienceMin: "", experienceMax: "", description: "",
                  maxBudget: "", budgetRateType: "monthly", workMode: "both(offshore/onsite)", targetLocation: "",
                  tenure: "", startDate: "", endDate: "", headcount: "1", visibility: "global",
                });
                setCurrentStep(1);
                setSubmitted(false);
              }}
            >
              Post Another
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-3 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest">
          <FilePlus size={14} /> New Post
        </div>
        <h1 className="text-3xl font-bold text-text-primary tracking-tight">Post a Requirement</h1>
        <p className="text-text-secondary mt-1 text-lg">
          Broadcast your talent needs to verified vendors on the marketplace.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Desktop Sidebar Progress */}
        <div className="hidden md:block w-56 shrink-0 border-r border-border/50 pr-8">
          <div className="sticky top-24 space-y-6">
            {STEPS.map((step, idx) => {
              const isCompleted = currentStep > step.id;
              const isCurrent = currentStep === step.id;

              return (
                <div key={step.id} className="relative">
                  {idx !== STEPS.length - 1 && (
                    <div className={`absolute left-5 top-10 bottom-[-24px] w-0.5 ${isCompleted ? 'bg-primary' : 'bg-border'}`}></div>
                  )}
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-300 ${isCompleted
                      ? 'bg-primary border-primary text-white'
                      : isCurrent
                        ? 'bg-primary border-primary text-white scale-110 shadow-md ring-4 ring-primary/20'
                        : 'bg-bg-section border-border text-text-muted group-hover:border-text-secondary'
                      }`}>
                      {isCompleted ? <Check size={16} strokeWidth={3} /> : <step.icon size={18} />}
                    </div>
                    <div className="pt-2">
                      <p className={`text-[10px] uppercase tracking-widest font-black ${isCurrent || isCompleted ? 'text-primary' : 'text-text-muted'}`}>
                        Step {step.id}
                      </p>
                      <p className={`text-sm font-bold ${isCurrent ? 'text-text-primary' : isCompleted ? 'text-text-secondary' : 'text-text-muted'}`}>
                        {step.title}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div >
        </div >

        {/* Mobile Progress Bar */}
        <div className="md:hidden flex items-center gap-1 mb-6 bg-white p-3 rounded-2xl shadow-sm border border-border">
          {STEPS.map((step) => (
            <div
              key={step.id}
              className={`flex-1 h-2 rounded-full transition-all duration-300 ${currentStep >= step.id ? "bg-primary" : "bg-bg-main"
                }`}
            />
          ))}
        </div>

        {/* Form Container */}
        <div className="flex-1">
          <Card className="border-0 shadow-lg bg-white overflow-hidden relative">

            {/* Form Content */}
            <div className="p-6 md:p-8">
              {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                      <X size={12} className="text-red-700" />
                    </div>
                    {error}
                  </div>
                  <button onClick={() => setError("")}>
                    <X size={16} className="text-red-700/50 hover:text-red-700" />
                  </button>
                </div>
              )}

              {/* Step 1: Basic Info */}
              {currentStep === 1 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="mb-8">
                    <h2 className="text-xl font-bold text-text-primary">Job Details</h2>
                    <p className="text-sm text-text-secondary">What kind of role are you looking to fill?</p>
                  </div>

                  <Input
                    label="Job Title"
                    placeholder="e.g. Senior Frontend Developer"
                    value={formData.title}
                    onChange={(e) => handleChange("title", e.target.value)}
                    required
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Input
                      label="Headcount Needed"
                      type="number"
                      min="1"
                      placeholder="e.g. 1"
                      value={formData.headcount}
                      onChange={(e) => handleChange("headcount", e.target.value)}
                      required
                    />
                    <Input
                      label="Expected Tenure"
                      placeholder="e.g. 6 months extendable"
                      value={formData.tenure}
                      onChange={(e) => handleChange("tenure", e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Input
                      label="Est. Start Date (Optional)"
                      type="date"
                      min={new Date().toISOString().split('T')[0]} // Prevents past dates
                      max="2999-12-31" // Restricts year
                      value={formData.startDate}
                      onChange={(e) => {
                        let val = e.target.value;
                        if (val) {
                          const parts = val.split('-');
                          if (parts[0] && parts[0].length > 4) {
                            parts[0] = parts[0].substring(0, 4);
                            val = parts.join('-');
                          }
                        }
                        handleChange("startDate", val);
                      }}
                    />
                    <Input
                      label="Est. End Date (Optional)"
                      type="date"
                      min={new Date().toISOString().split('T')[0]} // Prevents past dates
                      max="2999-12-31" // Restricts year
                      value={formData.endDate}
                      onChange={(e) => {
                        let val = e.target.value;
                        if (val) {
                          const parts = val.split('-');
                          if (parts[0] && parts[0].length > 4) {
                            parts[0] = parts[0].substring(0, 4);
                            val = parts.join('-');
                          }
                        }
                        handleChange("endDate", val);
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Skills & Experience */}
              {currentStep === 2 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="mb-8">
                    <h2 className="text-xl font-bold text-text-primary">Skills & Scope</h2>
                    <p className="text-sm text-text-secondary">Define the technical requirements for the role.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-1.5">
                      Required Skills <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-2 mb-3">
                      <Input
                        placeholder="e.g. React, Next.js, Node"
                        value={currentSkill}
                        onChange={(e) => setCurrentSkill(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddSkill();
                          }
                        }}
                      />
                      <Button
                        type="button"
                        onClick={handleAddSkill}
                        variant="secondary"
                        disabled={!currentSkill.trim()}
                        className="px-6"
                      >
                        Add
                      </Button>
                    </div>

                    <div className="flex flex-wrap gap-2 min-h-[40px] p-4 bg-bg-main rounded-xl border border-border/50">
                      {formData.skillsRequired.length === 0 ? (
                        <span className="text-sm text-text-muted italic flex items-center">Add skills required for the role.</span>
                      ) : (
                        formData.skillsRequired.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-border shadow-sm rounded-lg text-sm font-bold text-text-primary group"
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() => handleRemoveSkill(skill)}
                              className="text-text-muted hover:text-red-500 bg-bg-main hover:bg-red-50 rounded-md p-0.5 transition-colors"
                            >
                              <X size={14} />
                            </button>
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Input
                      label="Min Experience (Years)"
                      type="number"
                      min="0"
                      placeholder="e.g. 3"
                      value={formData.experienceMin}
                      onChange={(e) => handleChange("experienceMin", e.target.value)}
                    />
                    <Input
                      label="Max Experience (Years)"
                      type="number"
                      min="0"
                      placeholder="e.g. 7"
                      value={formData.experienceMax}
                      onChange={(e) => handleChange("experienceMax", e.target.value)}
                    />
                  </div>

                  <Textarea
                    label="Detailed Scope (Description)"
                    placeholder="Describe the day-to-day responsibilities and exact project scope..."
                    rows={4}
                    value={formData.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                  />
                </div>
              )}

              {/* Step 3: Rate & Location */}
              {currentStep === 3 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="mb-8">
                    <h2 className="text-xl font-bold text-text-primary">Budget & Rules</h2>
                    <p className="text-sm text-text-secondary">What limits and preferences should vendors know.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Input
                      label="Maximum Budget"
                      type="number"
                      min="0"
                      placeholder="e.g. 5000"
                      value={formData.maxBudget}
                      onChange={(e) => handleChange("maxBudget", e.target.value)}
                      required
                      className="text-lg font-semibold"
                    />
                    <Select
                      label="Budget Frequency"
                      value={formData.budgetRateType}
                      onChange={(e) => handleChange("budgetRateType", e.target.value)}
                      options={RATE_TYPES.map(t => ({ value: t.value, label: t.label }))}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Select
                      label="Work Mode Preference"
                      value={formData.workMode}
                      onChange={(e) => handleChange("workMode", e.target.value)}
                      options={LOCATION_PREFERENCES.map(t => ({ value: t.value, label: t.label }))}
                    />
                    <Input
                      label="Target Location / Timezone"
                      placeholder="e.g. EST or Pune, India"
                      value={formData.targetLocation}
                      onChange={(e) => handleChange("targetLocation", e.target.value)}
                    />
                  </div>

                  <div className="pt-4 mt-2 border-t border-border">
                    <label className="block text-sm font-medium text-text-primary mb-3">Posting Visibility</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div
                        className={`p-4 rounded-xl border flex cursor-pointer transition-colors ${formData.visibility === 'global' ? 'bg-primary/5 border-primary shadow-sm' : 'bg-white border-border hover:bg-bg-main'}`}
                        onClick={() => handleChange('visibility', 'global')}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5 mb-1">
                            <Globe size={13} className={formData.visibility === 'global' ? 'text-primary' : 'text-text-muted'} />
                            <h4 className={`text-sm font-bold ${formData.visibility === 'global' ? 'text-primary' : 'text-text-primary'}`}>Public</h4>
                          </div>
                          <p className="text-xs text-text-secondary">Visible to all vendors with your company name shown.</p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${formData.visibility === 'global' ? 'bg-primary border-primary' : 'border-text-muted bg-white'}`}>
                          {formData.visibility === 'global' && <Check size={12} className="text-white" />}
                        </div>
                      </div>
                      <div
                        className={`p-4 rounded-xl border flex cursor-pointer transition-colors ${formData.visibility === 'anonymous' ? 'bg-primary/5 border-primary shadow-sm' : 'bg-white border-border hover:bg-bg-main'}`}
                        onClick={() => handleChange('visibility', 'anonymous')}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5 mb-1">
                            <Eye size={13} className={formData.visibility === 'anonymous' ? 'text-primary' : 'text-text-muted'} />
                            <h4 className={`text-sm font-bold ${formData.visibility === 'anonymous' ? 'text-primary' : 'text-text-primary'}`}>Anonymous</h4>
                          </div>
                          <p className="text-xs text-text-secondary">Visible to all vendors but your identity is hidden.</p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${formData.visibility === 'anonymous' ? 'bg-primary border-primary' : 'border-text-muted bg-white'}`}>
                          {formData.visibility === 'anonymous' && <Check size={12} className="text-white" />}
                        </div>
                      </div>
                      <div
                        className={`p-4 rounded-xl border flex transition-colors ${networkSize === 0 ? 'opacity-60 cursor-not-allowed bg-bg-section border-border' : `cursor-pointer ${formData.visibility === 'network' ? 'bg-primary/5 border-primary shadow-sm' : 'bg-white border-border hover:bg-bg-main'}`}`}
                        onClick={() => networkSize > 0 && handleChange('visibility', 'network')}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5 mb-1">
                            <Network size={13} className={formData.visibility === 'network' ? 'text-primary' : 'text-text-muted'} />
                            <h4 className={`text-sm font-bold ${formData.visibility === 'network' ? 'text-primary' : 'text-text-primary'}`}>My Network</h4>
                          </div>
                          <p className="text-xs text-text-secondary">
                            {networkSize === 0
                              ? 'Add vendors to your network to enable this option.'
                              : `Visible only to your ${networkSize} connected vendor${networkSize === 1 ? '' : 's'}.`}
                          </p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${formData.visibility === 'network' ? 'bg-primary border-primary' : 'border-text-muted bg-white'}`}>
                          {formData.visibility === 'network' && <Check size={12} className="text-white" />}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Review */}
              {currentStep === 4 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="mb-8">
                    <h2 className="text-xl font-bold text-text-primary">Final Review</h2>
                    <p className="text-sm text-text-secondary">Verify all details before posting to the marketplace.</p>
                  </div>

                  <div className="bg-bg-main rounded-2xl p-6 border border-border">
                    <div className="flex items-start justify-between mb-6 pb-6 border-b border-border/50">
                      <div>
                        <h3 className="text-xl font-black text-text-primary mb-2">{formData.title}</h3>
                        <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-text-secondary">
                          <span className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-md border border-border">
                            <Users size={14} className="text-primary" /> {formData.headcount} needed
                          </span>
                          <span className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-md border border-border">
                            <Clock size={14} className="text-amber-500" /> {formData.tenure || 'Flexible tenure'}
                          </span>
                          <span className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-md border border-border">
                            <IndianRupee size={14} className="text-emerald-500" /> Max {formData.maxBudget}/{RATE_TYPES.find(t => t.value === formData.budgetRateType)?.label.toLowerCase()}
                          </span>
                        </div>
                      </div>
                      <Badge variant="available" className="text-xs uppercase px-3 py-1 bg-primary/10 text-primary border-primary/20">
                        {formData.visibility === 'network' ? 'Network only' : `${formData.visibility} visibility`}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-text-muted mb-3">Target Profile</p>
                        <ul className="space-y-2 text-sm text-text-secondary">
                          <li className="flex gap-2"><span className="font-bold w-20 text-text-primary">Experience:</span> {formData.experienceMin}-{formData.experienceMax} years</li>
                          <li className="flex gap-2"><span className="font-bold w-20 text-text-primary">Work Mode:</span> <span className="capitalize">{formData.workMode === "both(offshore/onsite)" ? "Both (Onsite, Offshore)" : formData.workMode}</span></li>
                          {formData.targetLocation && <li className="flex gap-2"><span className="font-bold w-20 text-text-primary">Location:</span> {formData.targetLocation}</li>}
                        </ul>
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-text-muted mb-3">Required Skills</p>
                        <div className="flex flex-wrap gap-1.5">
                          {formData.skillsRequired.map((skill) => (
                            <span key={skill} className="px-2 py-1 bg-white border border-border rounded-md text-xs font-bold text-text-primary">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {formData.description && (
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-text-muted mb-2">Description</p>
                        <p className="text-sm text-text-secondary leading-relaxed bg-white p-3 rounded-xl border border-border">
                          {formData.description}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Form Controls */}
            <div className="p-6 md:px-8 border-t border-border bg-bg-main/30 flex items-center justify-between">
              <Button
                variant="secondary"
                className="h-11 px-6 font-bold"
                onClick={handleBack}
                disabled={currentStep === 1 || createRequirement.isPending}
              >
                <ArrowLeft size={16} className="mr-2" />
                Back
              </Button>

              {currentStep < 4 ? (
                <Button className="h-11 px-8 font-bold text-white shadow-md" onClick={handleNext}>
                  Continue
                  <ArrowRight size={16} className="ml-2" />
                </Button>
              ) : (
                <Button
                  className="h-11 px-8 font-bold text-white shadow-md bg-text-primary hover:bg-black"
                  onClick={handleSubmit}
                  disabled={createRequirement.isPending}
                >
                  {createRequirement.isPending ? (
                    <><Loader2 size={16} className="animate-spin mr-2" /> Posting...</>
                  ) : (
                    <><Check size={16} className="mr-2" /> Publish Requirement</>
                  )}
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
