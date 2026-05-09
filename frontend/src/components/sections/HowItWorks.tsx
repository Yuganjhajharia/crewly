"use client";

import { Card } from "@/components/ui/card";
import { UserPlus, Search, Send, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const steps = [
  {
    icon: UserPlus,
    step: "01",
    title: "Create Your Account",
    description:
      "Sign up and set up your unified company profile in less than two minutes. You get access to a split dashboard immediately.",
  },
  {
    icon: Search,
    step: "02",
    title: "Browse or List Resources",
    description:
      "Add your bench resources to the marketplace, or instantly browse available talent by trade, skills, location, and rate.",
  },
  {
    icon: Send,
    step: "03",
    title: "Request to Book",
    description:
      "Found the right person? Submit a booking request with project details. The owning company gets notified instantly.",
  },
  {
    icon: CheckCircle,
    step: "04",
    title: "Confirm & Start Work",
    description:
      "Once accepted, the resource status updates automatically. Work begins with full transparency back to your dashboard.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-20 md:py-28 bg-bg-section">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-brand/30 text-sm font-medium text-text-primary mb-4">
            How It Works
          </span>
          <h2 className="text-3xl md:text-4xl font-semibold text-text-primary mb-4 mask-reveal">
            From search to booking in minutes
          </h2>
          <p className="text-text-secondary text-lg">
            Crewly simplifies talent sharing into four straightforward steps.
            No phone tag, no delays, no guesswork.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className="relative h-full" hover>
                <span className="text-5xl font-bold text-bg-main absolute top-4 right-4">
                  {step.step}
                </span>
                <div className="w-12 h-12 bg-brand/30 rounded-2xl flex items-center justify-center mb-4">
                  <step.icon size={22} className="text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">
                  {step.title}
                </h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {step.description}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
