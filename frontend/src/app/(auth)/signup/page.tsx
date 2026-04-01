import Link from "next/link";
import { SignupForm } from "@/components/features/auth/SignupForm";
import { SignupSidebar } from "@/components/features/auth/SignupSidebar";

export const metadata = {
  title: "Sign up | Crewly",
  description: "Create your Crewly account",
};

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      {/* Left Side: Marketing Sidebar */}
      <SignupSidebar />

      {/* Right Side: Signup Form */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-10 sm:py-16 bg-bg-section/30">
        <div className="w-full max-w-[540px]">
          {/* Logo & Header (Visible on Mobile) */}
          <div className="text-center mb-10 lg:text-left lg:mb-12">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-8 group">
              <div className="w-11 h-11 bg-primary rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <span className="text-white font-bold text-lg">C</span>
              </div>
              <span className="text-2xl font-semibold text-text-primary tracking-tight">
                Crewly
              </span>
            </Link>
            <h1 className="text-2xl sm:text-4xl font-bold text-text-primary mb-2 tracking-tight">
              Get started with Crewly
            </h1>
            <p className="text-text-secondary text-base sm:text-lg">
              The real-time marketplace for verified B2B resources.
            </p>
          </div>

          {/* The Multi-step Signup Form */}
          <SignupForm />

          {/* Footer */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border/50 pt-8">
            <p className="text-sm text-text-secondary">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-primary hover:underline underline-offset-4 transition-all"
              >
                Log in
              </Link>
            </p>
            <div className="flex gap-4">
              <Link href="/terms" className="text-[12px] text-text-muted hover:text-text-primary transition-colors">Terms</Link>
              <Link href="/privacy" className="text-[12px] text-text-muted hover:text-text-primary transition-colors">Privacy</Link>
              <Link href="/help" className="text-[12px] text-text-muted hover:text-text-primary transition-colors">Help Center</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
