"use client";

import {
  Users,
  Clock,
  Eye,
  ToggleRight,
  Bell,
  BarChart3,
  Shield,
  ArrowUpRight,
} from "lucide-react";
import { motion } from "framer-motion";

const features = [
  {
    icon: Users,
    title: "Resource Marketplace",
    description: "Browse verified contractors by skills, location, and rate.",
    className: "md:col-span-2 md:row-span-2 bg-brand/5 border-brand/20",
    iconBg: "bg-brand/20",
    iconColor: "text-amber-600",
    large: true
  },
  {
    icon: Clock,
    title: "Instant Booking",
    description: "Submit requests in seconds. Instant notifications.",
    className: "md:col-span-2 bg-secondary/10 border-secondary/20",
  },
  {
    icon: Eye,
    title: "Real-Time Availability",
    description: "See who's available right now. Status updates automatically.",
    className: "md:col-span-1 bg-white border-neutral-200",
  },
  {
    icon: ToggleRight,
    title: "Dual-Role Accounts",
    description: "Switch between hiring and listing with one click.",
    className: "md:col-span-1 bg-white border-neutral-200",
  },
  {
    icon: BarChart3,
    title: "Live Analytics",
    description: "Track utilisation, activity, and revenue metrics.",
    className: "md:col-span-2 bg-emerald-500/5 border-emerald-500/20",
    iconBg: "bg-emerald-500/20",
    iconColor: "text-emerald-600"
  },
  {
    icon: Bell,
    title: "Smart Alerts",
    description: "Never miss a booking request or confirmation.",
    className: "bg-white border-neutral-200",
  },
  {
    icon: Shield,
    title: "Verified Talent",
    description: "Certification and experience levels checked.",
    className: "bg-white border-neutral-200",
  },
];

export function FeaturesSection() {
  return (
    <section className="py-24 md:py-32 bg-bg-app relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-brand/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
      
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 relative">
        {/* Header */}
        <div className="text-left mb-16 space-y-4">
          <motion.span 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-xs font-bold text-amber-600 uppercase tracking-widest"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            Capabilities
          </motion.span>
          <h2 className="text-4xl md:text-5xl font-bold text-text-primary tracking-tight max-w-2xl leading-[1.1]">
            Everything you need to <span className="text-amber-600">manage contractors</span> in one place.
          </h2>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[180px]">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className={`group relative overflow-hidden p-6 rounded-3xl border transition-all duration-500 hover:shadow-2xl hover:shadow-black/5 ${feature.className || 'bg-white border-neutral-200'}`}
            >
              <div className="relative z-10 h-full flex flex-col">
                <div className={`w-12 h-12 ${feature.iconBg || 'bg-secondary/40'} rounded-2xl flex items-center justify-center mb-auto transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6`}>
                  <feature.icon size={24} className={feature.iconColor || 'text-primary'} />
                </div>
                
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className={`font-bold text-text-primary ${feature.large ? 'text-xl' : 'text-lg'}`}>
                      {feature.title}
                    </h3>
                    <ArrowUpRight size={18} className="opacity-0 -translate-x-2 translate-y-2 group-hover:opacity-40 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300" />
                  </div>
                  <p className={`text-text-secondary leading-relaxed ${feature.large ? 'text-base opacity-80' : 'text-sm opacity-60'}`}>
                    {feature.description}
                  </p>
                </div>
              </div>

              {/* Decorative element for large cards */}
              {feature.large && (
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-brand/10 rounded-full blur-3xl transition-all duration-700 group-hover:scale-150 group-hover:bg-brand/20" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
