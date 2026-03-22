"use client";

import { Card } from "@/components/ui/card";
import {
  Users,
  Clock,
  Eye,
  ToggleRight,
  Bell,
  BarChart3,
  Shield,
  Repeat,
} from "lucide-react";
import { motion } from "framer-motion";

const features = [
  {
    icon: Users,
    title: "Resource Marketplace",
    description:
      "Browse and search verified contractors by trade, skills, location, and day rate with real-time availability.",
  },
  {
    icon: Clock,
    title: "Instant Booking",
    description:
      "Submit booking requests in seconds. Vendors get notified instantly and can accept or decline right away.",
  },
  {
    icon: Eye,
    title: "Real-Time Availability",
    description:
      "See who's available right now. Resource status updates automatically when bookings are confirmed.",
  },
  {
    icon: ToggleRight,
    title: "Dual-Role Accounts",
    description:
      "Switch between hiring and listing contractors with one click. One account, two powerful capabilities.",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description:
      "Get real-time alerts for booking requests, confirmations, and status changes — never miss an opportunity.",
  },
  {
    icon: BarChart3,
    title: "Dashboard Analytics",
    description:
      "Track utilisation rates, booking activity, bench size, and revenue metrics from your personalised dashboard.",
  },
  {
    icon: Shield,
    title: "Verified Contractors",
    description:
      "All contractors include certification details, experience levels, and verified company information.",
  },
  {
    icon: Repeat,
    title: "Re-booking Made Easy",
    description:
      "Loved working with a contractor? Re-book them for future projects directly from your booking history.",
  },
];

export function FeaturesSection() {
  return (
    <section className="py-20 md:py-28 bg-bg-section">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-brand/30 text-sm font-medium text-text-primary mb-4">
            Features
          </span>
          <h2 className="text-3xl md:text-4xl font-semibold text-text-primary mb-4">
            Everything you need to manage contractors
          </h2>
          <p className="text-text-secondary text-lg">
            Crewly brings together all the tools you need to hire and manage
            contractors in one seamless platform.
          </p>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <Card className="h-full" hover>
                <div className="w-11 h-11 bg-secondary/60 rounded-xl flex items-center justify-center mb-4">
                  <feature.icon size={20} className="text-primary" />
                </div>
                <h3 className="text-base font-semibold text-text-primary mb-2">
                  {feature.title}
                </h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {feature.description}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
