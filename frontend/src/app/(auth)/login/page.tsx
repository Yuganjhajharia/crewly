"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { LogIn, Loader2, Eye, EyeOff, Zap } from "lucide-react";
import { useState, useEffect, Suspense } from "react";
import { trpc } from "@/lib/trpc/client";
import { useAuth } from "@/store/AuthContext";
import { useRouter } from "next/navigation";

function LoginContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { login, user: currentUser } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (currentUser) {
      router.push("/dashboard");
    }
  }, [currentUser, router]);

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      login(data.token, data.user);
      router.push("/dashboard");
    },
    onError: (err) => {
      setError(err.message || "Invalid email or password");
    },
  });

  const handlePasswordLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setError("");
    loginMutation.mutate({ email, password });
  };

  return (
    <div className="min-h-screen bg-bg-main flex items-center justify-center px-4 sm:px-6 py-10 sm:py-16">
      {/* Warm background decoration */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-[20%] -right-[10%] w-[40%] h-[40%] rounded-full bg-brand/10 blur-[120px]" />
        <div className="absolute -bottom-[10%] -left-[10%] w-[35%] h-[35%] rounded-full bg-secondary/10 blur-[100px]" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-8 group">
            <div className="w-11 h-11 bg-primary rounded-xl flex items-center justify-center shadow-md group-hover:bg-primary-hover transition-colors">
              <span className="text-white font-black text-lg">C</span>
            </div>
            <span className="text-2xl font-extrabold text-text-primary tracking-tight">Crewly</span>
          </Link>

          <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 rounded-full bg-brand/30 text-text-primary text-xs font-bold uppercase tracking-widest">
            <Zap size={12} className="text-callout" />
            B2B Resource Marketplace
          </div>
          <h1 className="text-3xl font-black text-text-primary mb-2 tracking-tight">
            Welcome back
          </h1>
          <p className="text-text-secondary text-base">Sign in to your account</p>
        </div>

        <Card className="p-6 sm:p-10 shadow-md border-border bg-white">
          {error && (
            <div className="bg-error border border-border text-text-primary text-sm px-4 py-3 rounded-xl mb-6">
              {error}
            </div>
          )}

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
              <Link href="/forgot-password" title="Coming soon!" className="text-sm font-semibold text-callout hover:text-callout/80 transition-colors">
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              className="w-full gap-2 h-12 text-base font-bold rounded-xl"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <LogIn size={18} />
              )}
              {loginMutation.isPending ? "Signing in..." : "Sign In"}
            </Button>

            <div className="my-6 flex items-center gap-4">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs font-bold text-text-muted uppercase tracking-wider">or</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            <button
              type="button"
              className="w-full flex items-center justify-center gap-3 h-12 rounded-xl border border-border bg-bg-section/50 text-sm font-semibold text-text-primary hover:bg-bg-section hover:border-border-hover transition-all duration-200 cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </button>
          </form>
        </Card>

        <p className="text-center text-sm text-text-secondary mt-8">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-bold text-callout hover:text-callout/80 transition-colors">
            Sign up free
          </Link>
        </p>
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
