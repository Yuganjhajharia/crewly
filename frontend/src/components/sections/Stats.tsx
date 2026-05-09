"use client";

import { motion, useMotionValue, useTransform, animate, useInView } from "framer-motion";
import { useEffect, useRef } from "react";

const stats = [
  { value: 500, label: "Active Contractors", suffix: "+" },
  { value: 1, label: "Average Hiring Time", prefix: "<", suffix: "hr" },
  { value: 95, label: "Booking Satisfaction", suffix: "%" },
  { value: 2, label: "Gross Booking Value", prefix: "₹", suffix: "Cr+" },
];

function CountUp({ value, direction = "up", delay = 0 }: { value: number; direction?: "up" | "down"; delay?: number }) {
  const count = useMotionValue(direction === "down" ? value : 0);
  const rounded = useTransform(count, (latest) => Math.round(latest));
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (isInView) {
      const controls = animate(count, value, {
        duration: 2,
        delay: delay,
        ease: [0.16, 1, 0.3, 1],
      });
      return controls.stop;
    }
  }, [isInView, count, value, delay]);

  return <motion.span ref={ref}>{rounded}</motion.span>;
}

export function StatsSection() {
  return (
    <section className="py-24 bg-bg-section relative overflow-hidden">
      {/* Background Dots */}
      <div className="absolute inset-0 bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30" />
      
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 relative">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="relative p-8 rounded-3xl bg-white border border-border shadow-sm hover:shadow-xl hover:shadow-black/5 transition-all duration-500 group text-center"
            >
              <div className="text-4xl md:text-5xl font-bold text-text-primary mb-3 flex items-center justify-center tracking-tight">
                {stat.prefix && <span className="text-callout mr-1">{stat.prefix}</span>}
                <CountUp value={stat.value} delay={index * 0.1} />
                {stat.suffix && <span className="text-callout ml-0.5">{stat.suffix}</span>}
              </div>
              <div className="text-xs md:text-sm font-bold text-text-muted uppercase tracking-widest">
                {stat.label}
              </div>
              
              {/* Decorative hover line */}
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-1.5 bg-callout rounded-t-lg transition-all duration-500 group-hover:w-16" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
