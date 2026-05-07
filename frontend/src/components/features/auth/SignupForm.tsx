"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import {
  UserPlus,
  Check,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Mail,
  Briefcase,
  Lock,
  Eye,
  EyeOff
} from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc/client";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { SignupStepIndicator } from "./SignupStepIndicator";

export function SignupForm() {
  const [step, setStep] = useState(1);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const router = useRouter();
  const { user: currentUser } = useAuth();

  // Redirect already-authenticated users to dashboard
  useEffect(() => {
    if (currentUser) {
      router.push("/dashboard");
    }
  }, [currentUser, router]);

  const totalSteps = 3;

  const signupMutation = trpc.auth.signup.useMutation({
    onSuccess: () => {
      setIsSuccess(true);
      setTimeout(() => {
        router.push(`/login?email=${encodeURIComponent(email)}&new=true`);
      }, 3000);
    },
    onError: (err) => {
      setError(err.message || "Something went wrong. Please try again.");
    },
  });

  const nextStep = () => {
    if (step === 1 && (!firstName || !lastName)) {
      setError("Please enter your full name.");
      return;
    }
    if (step === 2 && !companyName) {
      setError("Please enter your company name.");
      return;
    }
    setError("");
    setStep((s) => Math.min(s + 1, totalSteps));
  };

  const prevStep = () => {
    setError("");
    setStep((s) => Math.max(s - 1, 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < totalSteps) {
      nextStep();
      return;
    }

    setError("");
    if (!password || password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (!agreedToTerms) {
      setError("You must agree to the Terms of Service.");
      return;
    }

    signupMutation.mutate({
      firstName,
      lastName,
      companyName,
      email,
      password: password,
      role: "both",
    });
  };

  if (isSuccess) {
    return (
      <Card className="p-8 sm:p-12 shadow-sm text-center border-none bg-white">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-20 h-20 bg-secondary text-success rounded-full flex items-center justify-center mx-auto mb-8"
        >
          <Check size={40} />
        </motion.div>
        <h2 className="text-3xl font-bold text-text-primary mb-3">Welcome Aboard!</h2>
        <p className="text-text-secondary text-lg mb-10">
          Your account has been created. Redirecting you to verify your email...
        </p>
        <Loader2 className="animate-spin mx-auto text-primary" size={28} />
      </Card>
    );
  }

  const stepVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  };

  return (
    <Card className="p-8 sm:p-12 shadow-xl border-none bg-white relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-16 -mt-16" />

      <SignupStepIndicator currentStep={step} totalSteps={totalSteps} />

      <form className="space-y-8 relative" onSubmit={handleSubmit}>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-error border border-border text-text-primary text-sm px-4 py-3 rounded-xl flex items-center gap-2"
          >
            <div className="w-1.5 h-1.5 bg-text-primary rounded-full animate-pulse" />
            {error}
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              variants={stepVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="space-y-6"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <UserPlus className="text-primary" size={18} />
                </div>
                <h2 className="text-xl font-bold text-text-primary">Personal Details</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="h-12"
                  autoFocus
                />
                <Input
                  label="Last Name"
                  placeholder="Smith"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="h-12"
                />
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              variants={stepVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="space-y-6"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Briefcase className="text-primary" size={18} />
                </div>
                <h2 className="text-xl font-bold text-text-primary">Professional Context</h2>
              </div>
              <Input
                label="Company Name"
                placeholder="Acme Global Ltd"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="h-12"
                autoFocus
              />
              <div className="p-4 bg-primary/5 rounded-xl border border-primary/10 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-text-primary">Dual Identity Profile</p>
                  <p className="text-xs text-text-secondary">Switch between Client and Vendor modes instantly.</p>
                </div>
                <Check className="text-primary" size={20} />
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              variants={stepVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="space-y-6"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Mail className="text-primary" size={18} />
                </div>
                <h2 className="text-xl font-bold text-text-primary">Final Access</h2>
              </div>
              <div className="space-y-4">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12"
                />

                <div className="relative group">
                  <Input
                    label="Create Password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-[38px] text-text-muted hover:text-primary transition-colors focus:outline-none"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
              
              <label className="flex items-start gap-3 p-4 bg-bg-section/50 rounded-xl cursor-pointer hover:bg-bg-section transition-colors border border-border/50">
                <input
                  type="checkbox"
                  className="w-5 h-5 mt-0.5 rounded border-border accent-primary shrink-0"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                />
                <span className="text-sm leading-snug text-text-secondary">
                  I confirm that I have read and agree to the{" "}
                  <Link href="/terms" className="text-primary font-bold hover:underline">Terms</Link> and{" "}
                  <Link href="/privacy" className="text-primary font-bold hover:underline">Privacy Policy</Link>.
                </span>
              </label>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-4 pt-4">
          {step > 1 && (
            <Button
              type="button"
              className="h-12 px-6 rounded-xl border-border transition-all font-bold"
              onClick={prevStep}
              disabled={signupMutation.isPending}
            >
              <ArrowLeft size={18} className="mr-2" /> Back
            </Button>
          )}
          
          <Button
            type="submit"
            className={cn(
              "flex-1 h-12 rounded-xl font-bold text-white shadow-lg transition-all",
              step === totalSteps ? "bg-primary hover:bg-primary/90" : "bg-text-primary hover:bg-text-primary/90"
            )}
            disabled={signupMutation.isPending}
          >
            {signupMutation.isPending ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              step === totalSteps ? (
                <>Complete Signup <Check size={18} className="ml-2" /></>
              ) : (
                <>Continue <ArrowRight size={18} className="ml-2" /></>
              )
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
}
