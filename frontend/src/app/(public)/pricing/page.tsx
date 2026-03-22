import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";

export const metadata = {
  title: "Pricing – Crewly",
  description: "Simple, transparent pricing for Crewly's B2B Resource Marketplace.",
};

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

export default function PricingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-bg-section py-20">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-brand/30 text-sm font-medium text-text-primary mb-4">
            Pricing
          </span>
          <h1 className="text-4xl md:text-5xl font-semibold text-text-primary mb-6">
            Simple, transparent pricing
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto">
            No hidden fees. No surprises. Choose the plan that fits your
            business and scale as you grow.
          </p>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <Card
                key={plan.name}
                className={`relative p-8 flex flex-col ${plan.popular
                    ? "ring-2 ring-primary shadow-lg scale-[1.02]"
                    : ""
                  }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary text-white text-xs font-medium rounded-full">
                    Most Popular
                  </span>
                )}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-text-primary mb-1">{plan.name}</h3>
                  <p className="text-sm text-text-secondary mb-4">{plan.description}</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-semibold text-text-primary">{plan.price}</span>
                    {plan.period && (
                      <span className="text-text-secondary">{plan.period}</span>
                    )}
                  </div>
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check size={16} className="text-green-600 mt-0.5 shrink-0" />
                      <span className="text-sm text-text-secondary">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link href="/signup">
                  <Button
                    variant={plan.variant}
                    className="w-full gap-2"
                  >
                    {plan.cta}
                    <ArrowRight size={14} />
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
