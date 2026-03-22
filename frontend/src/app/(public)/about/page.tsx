import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Target, Eye, Lightbulb, ArrowRight, Users, Globe, Shield } from "lucide-react";

export const metadata = {
  title: "About Us – Crewly",
  description: "Learn about Crewly's mission to transform B2B resource hiring with transparency and speed.",
};

const values = [
  {
    icon: Eye,
    title: "Transparency",
    description: "No hidden fees, no surprises. Every rate, availability status, and resource detail is visible upfront.",
  },
  {
    icon: Lightbulb,
    title: "Efficiency",
    description: "We eliminate the phone tag, the spreadsheets, and the waiting. Find and book resources in minutes, not days.",
  },
  {
    icon: Shield,
    title: "Trust",
    description: "Every resource on our platform comes with verified certifications, real experience, and transparent reviews.",
  },
  {
    icon: Users,
    title: "Community",
    description: "We're building a network effect where every new member makes the marketplace more valuable for everyone.",
  },
];

const stats = [
  { value: "2025", label: "Founded" },
  { value: "500+", label: "Contractors" },
  { value: "200+", label: "Companies" },
  { value: "6", label: "Industries" },
];

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-bg-section py-20">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-block px-4 py-1.5 rounded-full bg-brand/30 text-sm font-medium text-text-primary mb-4">
              About Us
            </span>
            <h1 className="text-4xl md:text-5xl font-semibold text-text-primary mb-6">
              We&apos;re making resource hiring instant and transparent
            </h1>
            <p className="text-lg text-text-secondary leading-relaxed">
              Crewly was born from a simple observation: hiring skilled resources
              shouldn&apos;t take days of phone calls and spreadsheets. We&apos;re building
              the real-time marketplace that construction, engineering, and IT
              industries have been waiting for.
            </p>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-brand/30 rounded-xl flex items-center justify-center">
                  <Target size={20} className="text-primary" />
                </div>
                <h2 className="text-2xl font-semibold text-text-primary">Our Mission</h2>
              </div>
              <p className="text-text-secondary leading-relaxed mb-4">
                To reduce resource idle time by 30% and cut hiring time from days to
                under one hour by creating the most transparent, efficient digital
                Resource Marketplace in India.
              </p>
              <p className="text-text-secondary leading-relaxed">
                We believe that when resources are sitting idle and companies are
                desperately searching for help, the problem isn&apos;t a shortage of
                talent — it&apos;s a shortage of visibility. Crewly fixes that.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat) => (
                <Card key={stat.label} className="text-center p-6">
                  <div className="text-3xl font-semibold text-text-primary mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-text-secondary">{stat.label}</div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-bg-section">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-semibold text-text-primary mb-4">Our Values</h2>
            <p className="text-text-secondary text-lg">
              The principles that guide everything we build.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value) => (
              <Card key={value.title} className="text-center" hover>
                <div className="w-12 h-12 bg-brand/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <value.icon size={22} className="text-primary" />
                </div>
                <h3 className="text-base font-semibold text-text-primary mb-2">{value.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{value.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-semibold text-text-primary mb-4">
            Join the marketplace
          </h2>
          <p className="text-text-secondary text-lg mb-8 max-w-xl mx-auto">
            Whether you&apos;re hiring or listing, Crewly is free to get started.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/signup">
              <Button className="gap-2">
                Get Started <ArrowRight size={16} />
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="secondary">Contact Us</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
