import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  UserPlus,
  Search,
  Users,
  Send,
  CheckCircle,
  Building2,
  ArrowRight,
} from "lucide-react";

export const metadata = {
  title: "How It Works - Crewly",
  description: "Learn how Crewly connects companies with skilled resources in four simple steps.",
};

const steps = [
  {
    icon: UserPlus,
    title: "Create Your Account",
    description: "Sign up and set up your unified company profile in less than 2 minutes.",
  },
  {
    icon: Users,
    title: "Build Your Bench",
    description: "List your available resources with their trade, skills, certifications, day rate, and location.",
  },
  {
    icon: Search,
    title: "Find the Right Talent",
    description: "Browse available resources instantly by trade, skills, location, and rate.",
  },
  {
    icon: Send,
    title: "Request & Book",
    description: "Submit project details and booking requests seamlessly. Track everything from your dashboard.",
  },
];

export default function HowItWorksPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-bg-section py-20">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-brand/30 text-sm font-medium text-text-primary mb-4">
            How It Works
          </span>
          <h1 className="text-4xl md:text-5xl font-semibold text-text-primary mb-6">
            Simple, fast, transparent
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            Crewly provides a unified platform to manage your workforce and hire external talent.
            Everything you need in one place.
          </p>
        </div>
      </section>

      {/* Unified Journey */}
      <section className="py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-callout/40 rounded-xl flex items-center justify-center">
              <Building2 size={20} className="text-primary" />
            </div>
            <h2 className="text-2xl font-semibold text-text-primary">Your Complete Talent Platform</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => (
              <Card key={step.title} hover className="relative">
                <span className="absolute top-4 right-4 text-4xl font-bold text-bg-main">
                  0{index + 1}
                </span>
                <div className="w-11 h-11 bg-callout/30 rounded-xl flex items-center justify-center mb-4">
                  <step.icon size={20} className="text-primary" />
                </div>
                <h3 className="text-base font-semibold text-text-primary mb-2">{step.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{step.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-bg-section">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <Card className="bg-white p-8 md:p-12 flex flex-col md:flex-row items-center gap-8">
            <div className="w-16 h-16 bg-brand/30 rounded-2xl flex items-center justify-center shrink-0">
              <CheckCircle size={28} className="text-primary" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h3 className="text-xl font-semibold text-text-primary mb-2">
                Ready to transform how you work?
              </h3>
              <p className="text-text-secondary">
                Join a dynamic network of companies building their bench and expanding their capabilities without limits.
              </p>
            </div>
            <Link href="/signup">
              <Button className="gap-2 shrink-0">
                Get Started
                <ArrowRight size={16} />
              </Button>
            </Link>
          </Card>
        </div>
      </section>
    </div>
  );
}