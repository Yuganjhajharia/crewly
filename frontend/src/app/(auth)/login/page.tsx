"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { LogIn, Loader2, Eye, EyeOff, Lock, Mail, ArrowLeft } from "lucide-react";
import { useState, useEffect, Suspense, useRef } from "react";
import { trpc } from "@/lib/trpc/client";
import { useAuth } from "@/store/AuthContext";
import { useRouter, useSearchParams } from "next/navigation";

function LoginContent() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";
  const isNewUser = searchParams.get("new") === "true";

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"login" | "otp">(isNewUser ? "otp" : "login");
  const [error, setError] = useState("");
  const { login, user: currentUser } = useAuth();
  const router = useRouter();

  // Redirect already-authenticated users to dashboard
  useEffect(() => {
    if (currentUser) {
      router.push("/dashboard");
    }
  }, [currentUser, router]);

  // Mutation 1: Standard Password Login
  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      login(data.token, data.user);
      router.push("/dashboard");
    },
    onError: (err) => {
      // If the email is correctly registered but not verified, redirect to OTP step
      if (err.message === "EMAIL_UNVERIFIED") {
        setStep("otp");
        setError("");
        // Also request a fresh OTP for the user
        requestOtpMutation.mutate({ email });
        return;
      }
      setError(err.message || "Invalid email or password");
    },
  });

  // Mutation 2: Request OTP (for new users)
  const requestOtpMutation = trpc.auth.requestOtp.useMutation({
    onSuccess: () => {
      setStep("otp");
      setError("");
    },
    onError: (err) => {
      setError(err.message || "Failed to send code. Please try again.");
    },
  });

  // Mutation 3: Verify OTP (for new users)
  const verifyOtpMutation = trpc.auth.verifyOtp.useMutation({
    onSuccess: (data) => {
      login(data.token, data.user);
      router.push("/dashboard");
    },
    onError: (err) => {
      setError(err.message || "Invalid or expired code");
    },
  });

  const hasRequestedOtp = useRef(false);
  // Auto-send OTP if coming from signup
  useEffect(() => {
    if (initialEmail && isNewUser && !hasRequestedOtp.current) {
      hasRequestedOtp.current = true;
      setStep("otp");
      requestOtpMutation.mutate({ email: initialEmail });
    }
  }, [initialEmail, isNewUser, requestOtpMutation]);

  const handlePasswordLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setError("");
    loginMutation.mutate({ email, password });
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;
    verifyOtpMutation.mutate({ email, otp });
  };

  return (
    <div className="min-h-screen bg-bg-section flex items-center justify-center px-4 sm:px-6 py-10 sm:py-16">
      <div className="w-full max-w-md">
        {/* Logo & Header */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-8 group">
            <div className="w-11 h-11 bg-primary rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <span className="text-white font-bold text-lg">C</span>
            </div>
            <span className="text-2xl font-semibold text-text-primary tracking-tight">
              Crewly
            </span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-semibold text-text-primary mb-2 tracking-tight">
            {step === "login" ? "Welcome back" : "Verify your email"}
          </h1>
          <p className="text-text-secondary text-base">
            {step === "login" 
              ? "Sign in to your account" 
              : `A verification code was sent to ${email}`}
          </p>
        </div>

        <Card className="p-6 sm:p-10 shadow-sm transition-all duration-300">
          {error && (
            <div className="bg-error border border-border text-text-primary text-sm px-4 py-3 rounded-xl mb-6">
              {error}
            </div>
          )}

          {step === "login" ? (
            <form className="space-y-6" onSubmit={handlePasswordLogin}>
              <Input
                label="Email Address"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <div className="relative group">
                <Input
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-[38px] text-text-muted hover:text-primary transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-border accent-primary" />
                  <span className="text-sm text-text-secondary">Remember me</span>
                </label>
                <Link href="/forgot-password" title="Coming soon!" className="text-sm font-medium text-primary hover:underline">
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                className="w-full gap-2 h-12 text-base"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <LogIn size={18} />
                )}
                {loginMutation.isPending ? "Signing in..." : "Sign In"}
              </Button>

              {/* Divider - ONLY FOR LOGIN STEP */}
              <div className="my-8 flex items-center gap-4">
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs font-medium text-text-muted uppercase tracking-wider">
                  or continue with
                </span>
                <div className="flex-1 h-px bg-border" />
              </div>

              {/* Google - ONLY FOR LOGIN STEP */}
              <button
                type="button"
                className="w-full flex items-center justify-center gap-3 h-12 rounded-full border-2 border-border bg-white text-sm font-medium text-text-primary hover:bg-bg-section hover:border-text-muted transition-all duration-200 cursor-pointer"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </button>
            </form>
          ) : (
            <form className="space-y-6" onSubmit={handleVerifyOtp}>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-text-primary">
                  Verification Code
                </label>
                <div className="flex gap-2 justify-between">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="000000"
                    className="w-full h-14 text-center text-2xl font-bold tracking-[0.5em] rounded-xl border-2 border-border focus:border-primary outline-none transition-all placeholder:text-text-muted/30"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    autoFocus
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full gap-2 h-12 text-base"
                disabled={verifyOtpMutation.isPending || otp.length !== 6}
              >
                {verifyOtpMutation.isPending ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <LogIn size={18} />
                )}
                {verifyOtpMutation.isPending ? "Verifying..." : "Verify & Start"}
              </Button>

              <div className="text-center">
                <Link
                  href="/signup"
                  className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors py-2 flex items-center justify-center gap-2 mx-auto"
                >
                  <ArrowLeft size={16} /> Back
                </Link>
              </div>
            </form>
          )}
        </Card>

        {step === "login" && (
           <p className="text-center text-sm text-text-secondary mt-8">
           Don&apos;t have an account?{" "}
           <Link href="/signup" className="font-semibold text-primary hover:underline">
             Sign up
           </Link>
         </p>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}
