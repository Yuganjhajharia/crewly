"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Check, ArrowRight, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

const plans = [
  {
    name: "Starter",
    price: "Free",
    period: "",
    description: "Perfect for small agencies or companies just getting started.",
    features: [
      "Up to 5 resource listings",
      "Basic search & browse",
      "Email notifications",
      "Standard support",
      "Company profile",
    ],
    cta: "Get Started Free",
    variant: "secondary" as const,
    popular: false,
  },
  {
    name: "Professional",
    price: "₹7,999",
    period: "/month",
    description: "For growing agencies and companies with active resource benches.",
    features: [
      "Unlimited resource listings",
      "Advanced search & filters",
      "Real-time notifications",
      "Priority support",
      "Dashboard analytics",
      "Dual-role account",
      "Booking management",
    ],
    cta: "Start Free Trial",
    variant: "primary" as const,
    popular: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For large organisations with complex resource management needs.",
    features: [
      "Everything in Professional",
      "Custom integrations",
      "Dedicated account manager",
      "SLA guarantee",
      "White-label options",
      "API access",
      "Volume discounts",
      "Custom reporting",
    ],
    cta: "Contact Sales",
    variant: "secondary" as const,
    popular: false,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-neutral-50 selection:bg-primary/20">
      {/* Background Decor */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute top-[20%] -right-[10%] w-[40%] h-[40%] rounded-full bg-blue-500/5 blur-[120px]" />
      </div>

      <main className="relative z-10 py-24 md:py-32">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          
          {/* Header Section */}
          <div className="text-center max-w-3xl mx-auto mb-20">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-sm font-medium text-primary mb-6"
            >
              <Sparkles className="w-4 h-4" />
              <span>Simple & Transparent Pricing</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-neutral-900 mb-6"
            >
              Plans that scale with your growing business
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg md:text-xl text-neutral-600"
            >
              No hidden fees. No surprises. Choose the perfect plan for your agency&apos;s resource management needs.
            </motion.p>
          </div>

          {/* Pricing Cards */}
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch"
          >
            {plans.map((plan) => (
              <motion.div key={plan.name} variants={itemVariants} className="h-full relative group">
                {plan.popular && (
                  <div className="absolute -top-4 left-0 right-0 flex justify-center z-20">
                    <span className="px-4 py-1.5 bg-neutral-900 text-white text-xs font-semibold uppercase tracking-wider rounded-full shadow-lg">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <Card
                  className={`relative h-full p-8 md:p-10 flex flex-col bg-white overflow-hidden transition-all duration-300 ${
                    plan.popular
                      ? "ring-2 ring-primary shadow-xl md:-translate-y-2 group-hover:shadow-2xl"
                      : "border-neutral-200 shadow-sm hover:shadow-md hover:border-neutral-300 group-hover:-translate-y-1"
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-[100px] -z-10" />
                  )}
                  
                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-neutral-900 mb-2">{plan.name}</h3>
                    <p className="text-neutral-500 text-sm min-h-[40px]">{plan.description}</p>
                    <div className="mt-6 flex items-baseline gap-1">
                      <span className="text-4xl md:text-5xl font-extrabold text-neutral-900 tracking-tight">{plan.price}</span>
                      {plan.period && (
                        <span className="text-neutral-500 font-medium">{plan.period}</span>
                      )}
                    </div>
                  </div>

                  <ul className="space-y-4 mb-10 flex-1">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <div className={`mt-0.5 shrink-0 rounded-full p-1 ${plan.popular ? 'bg-primary/10 text-primary' : 'bg-green-100 text-green-600'}`}>
                          <Check size={14} className="stroke-[3]" />
                        </div>
                        <span className="text-neutral-600 font-medium">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto">
                    <Link href="/signup" className="block w-full">
                      <Button
                        variant={plan.variant === "primary" ? "primary" : "secondary"}
                        className={`w-full py-6 font-semibold text-base transition-all duration-200 group-hover:scale-[1.02] ${
                          plan.popular ? "shadow-md hover:shadow-lg" : ""
                        }`}
                      >
                        {plan.cta}
                        {plan.variant === "primary" && <ArrowRight className="ml-2 w-4 h-4" />}
                      </Button>
                    </Link>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
