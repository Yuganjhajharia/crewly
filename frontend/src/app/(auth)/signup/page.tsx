import Link from "next/link";
import { SignupForm } from "@/components/features/auth/SignupForm";

export const metadata = {
  title: "Sign up | Crewly",
  description: "Create your Crewly account",
};

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-bg-section flex items-center justify-center px-4 sm:px-6 py-10 sm:py-16">
      <div className="w-full max-w-xl">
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
            Create your account
          </h1>
          <p className="text-text-secondary text-base">
            Join India&apos;s leading Resource Marketplace
          </p>
        </div>

        {/* The extracted Signup Form */}
        <SignupForm />

        <p className="text-center text-sm text-text-secondary mt-8">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-text-primary hover:underline underline-offset-2"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
