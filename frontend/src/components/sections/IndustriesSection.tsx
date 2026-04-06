"use client";

import { Card } from "@/components/ui/card";
import {
  HardHat,
  Wrench,
  Monitor,
  Factory,
  Building2,
  Zap,
} from "lucide-react";
import { INDUSTRIES } from "@/constants";
import { motion } from "framer-motion";

const iconMap: Record<string, React.ElementType> = {
  HardHat,
  Wrench,
  Monitor,
  Factory,
  Building2,
  Zap,
};

export function IndustriesSection() {
  return (
    <section className="py-20 md:py-28 bg-white">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-callout/50 text-sm font-medium text-text-primary mb-4">
            Industries
          </span>
          <h2 className="text-3xl md:text-4xl font-semibold text-text-primary mb-4">
            Built for industries that depend on skilled labour
          </h2>
          <p className="text-text-secondary text-lg">
            Crewly serves the industries where Resource availability and speed
            of hiring matter most.
          </p>
        </div>

        {/* Industries Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {INDUSTRIES.map((industry, index) => {
            const Icon = iconMap[industry.icon] || HardHat;
            return (
              <motion.div
                key={industry.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
              >
                <Card className="h-full" hover>
                  <div className="w-12 h-12 bg-callout/30 rounded-2xl flex items-center justify-center mb-4">
                    <Icon size={22} className="text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-text-primary mb-2">
                    {industry.name}
                  </h3>
                  <p className="text-text-secondary text-sm leading-relaxed">
                    {industry.description}
                  </p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
