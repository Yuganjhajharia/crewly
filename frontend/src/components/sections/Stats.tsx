"use client";

import { motion } from "framer-motion";

const stats = [
  { value: "500+", label: "Active Contractors" },
  { value: "<1hr", label: "Average Hiring Time" },
  { value: "95%", label: "Booking Satisfaction" },
  { value: "₹2Cr+", label: "Gross Booking Value" },
];

export function StatsSection() {
  return (
    <section className="py-16 bg-white border-y border-border">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="text-center"
            >
              <div className="text-3xl md:text-4xl font-semibold text-text-primary mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-text-secondary">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
