"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import {
  UserPlus,
  Eye,
  EyeOff,
  Check,
  Building2,
  HardHat,
  ArrowLeftRight,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc/client";
import { useAuth } from "@/store/AuthContext";
import { useRouter } from "next/navigation";

// Role selection is implicitly 'both' for unified profiles
type Role = "vendor" | "client" | "both";

export function SignupForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const router = useRouter();

  const signupMutation = trpc.auth.signup.useMutation({
    onSuccess: (data) => {
      login(data.token, data.user);
      router.push("/dashboard");
    },
    onError: (err) => {
      setError(err.message || "Something went wrong. Please try again.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!agreedToTerms) {
      setError("You must agree to the Terms of Service and Privacy Policy");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    signupMutation.mutate({
      firstName,
      lastName,
      companyName,
      email,
      password,
      role: "both",
    });
  };

  return (
    <Card className="p-6 sm:p-10 shadow-sm">
      <form className="space-y-6" onSubmit={handleSubmit}>
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {/* Name Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="First Name"
            placeholder="John"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
          <Input
            label="Last Name"
            placeholder="Smith"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </div>

        <Input
          label="Company Name"
          placeholder="Your Company Ltd"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          required
        />
        <Input
          label="Email Address"
          type="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        {/* Password */}
        <div className="relative">
          <Input
            label="Password"
            type={showPassword ? "text" : "password"}
            placeholder="Create a strong password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            className="absolute right-3 top-9 text-text-muted hover:text-text-primary transition-colors"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
          <p className="text-xs text-text-muted mt-1.5">
            Minimum 8 characters with a number and symbol
          </p>
        </div>

        {/* Terms */}
        <label className="flex items-start gap-3 text-sm text-text-secondary cursor-pointer select-none">
          <input
            type="checkbox"
            className="w-4 h-4 mt-0.5 rounded border-border accent-primary"
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
          />
          <span className="leading-snug">
            I agree to the{" "}
            <Link
              href="/terms"
              className="font-medium text-text-primary underline underline-offset-2 hover:text-primary"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              className="font-medium text-text-primary underline underline-offset-2 hover:text-primary"
            >
              Privacy Policy
            </Link>
          </span>
        </label>

        {/* Submit */}
        <Button
          type="submit"
          className="w-full gap-2 h-12 text-base mt-6"
          disabled={signupMutation.isPending}
        >
          {signupMutation.isPending ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <UserPlus size={18} />
          )}
          {signupMutation.isPending ? "Creating account..." : "Create Account"}
        </Button>
      </form>

      {/* Divider */}
      <div className="my-8 flex items-center gap-4">
        <div className="flex-1 h-px bg-border" />
        <span className="text-xs font-medium text-text-muted uppercase tracking-wider">
          or continue with
        </span>
        <div className="flex-1 h-px bg-border" />
      </div>

      {/* Google Sign-up */}
      <button
        type="button"
        className="w-full flex items-center justify-center gap-3 h-12 rounded-full border-2 border-border bg-white text-sm font-medium text-text-primary hover:bg-bg-section hover:border-text-muted transition-all duration-200 cursor-pointer"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.2h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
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
    </Card>
  );
}
