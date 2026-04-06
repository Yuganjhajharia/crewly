"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Target, Eye, Lightbulb, ArrowRight, Users, Globe, Shield, Activity, Zap } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const values = [
  {
    icon: Eye,
    title: "Transparency",
    description: "No hidden fees, no surprises. Every rate, availability status, and resource detail is visible upfront.",
  },
  {
    icon: Zap,
    title: "Velocity",
    description: "We eliminate the phone tag, the spreadsheets, and the waiting. Find and book resources in minutes.",
  },
  {
    icon: Shield,
    title: "Trust & Quality",
    description: "Every resource on our platform comes with verified certifications, real experience, and transparent reviews.",
  },
  {
    icon: Users,
    title: "Community",
    description: "We're building a network effect where every new member makes the marketplace more valuable for everyone.",
  },
];

const stats = [
  { value: "2025", label: "Founded", delay: 0.1 },
  { value: "500+", label: "Contractors", delay: 0.2 },
  { value: "200+", label: "Companies", delay: 0.3 },
  { value: "6", label: "Industries", delay: 0.4 },
];

const fadeUpInView = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
};

const staggerContainer = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true, margin: "-100px" },
  transition: { staggerChildren: 0.1 },
};

export function AboutClient() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);

  return (
    <div className="relative w-full overflow-hidden">
      {/* Hero */}
      <section ref={heroRef} className="relative py-28 md:py-36 flex flex-col items-center justify-center -mt-[80px] min-h-[80vh] overflow-hidden">
        {/* Abstract Background Elements */}
        <motion.div style={{ y, opacity }} className="absolute inset-0 -z-10 bg-bg-main" />
        <div className="absolute top-0 right-0 -m-32 w-96 h-96 bg-brand/30 rounded-full blur-3xl opacity-50 pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-100/40 rounded-full blur-[100px] opacity-60 pointer-events-none" />

        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 relative z-10 w-full">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-border/50 text-sm font-medium text-text-primary mb-8 shadow-sm"
            >
              <Activity size={16} className="text-brand" />
              <span>Redefining Resource Allocation</span>
            </motion.div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-text-primary tracking-tight mb-8 leading-[1.1]">
              Making resource hiring <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">
                instant and transparent
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-text-secondary leading-relaxed max-w-3xl">
              Crewly was born from a simple observation: hiring skilled resources
              shouldn&apos;t take days of phone calls and spreadsheets.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-24 bg-white relative">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            
            <motion.div
              initial="initial"
              whileInView="whileInView"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
              className="pr-0 md:pr-12"
            >
              <motion.div variants={fadeUpInView} className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 bg-bg-main border border-border/50 rounded-2xl flex items-center justify-center shadow-sm">
                  <Target size={24} className="text-primary" />
                </div>
                <h2 className="text-3xl font-bold text-text-primary">Our Mission</h2>
              </motion.div>
              
              <motion.div variants={fadeUpInView} className="space-y-6 text-lg text-text-secondary leading-relaxed">
                <p>
                  To reduce resource idle time by <strong className="text-text-primary font-semibold">30%</strong> and cut hiring time from days to
                  under one hour by creating the most transparent, efficient digital
                  Resource Marketplace in India.
                </p>
                <p>
                  We believe that when resources are sitting idle and companies are
                  desperately searching for help, the problem isn&apos;t a shortage of
                  talent — it&apos;s a shortage of visibility. <span className="text-text-primary font-medium">Crewly fixes that.</span>
                </p>
              </motion.div>
              
              <motion.div variants={fadeUpInView} className="mt-10">
                <Link href="/browse">
                  <Button variant="secondary" className="gap-2 h-12 px-6 rounded-full group transition-all duration-300 hover:border-text-primary hover:bg-bg-main border border-neutral-200">
                    See how it works
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </motion.div>
            </motion.div>

            {/* Bento Grid Stats */}
            <motion.div
              initial="initial"
              whileInView="whileInView"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
              className="grid grid-cols-2 gap-4 md:gap-6"
            >
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  variants={fadeUpInView}
                  transition={{ delay: stat.delay }}
                >
                  <Card className="flex flex-col items-center justify-center p-8 md:p-10 h-full border-border/40 shadow-sm bg-gradient-to-b from-white to-bg-main/30 hover:shadow-md transition-all duration-300 group">
                    <div className="text-4xl md:text-5xl font-bold text-text-primary tracking-tight mb-2 group-hover:scale-105 transition-transform duration-300">
                      {stat.value}
                    </div>
                    <div className="text-sm md:text-base font-medium text-text-secondary">{stat.label}</div>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
            
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 bg-bg-main relative">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <motion.div 
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeUpInView}
            className="text-center max-w-2xl mx-auto mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-6">Built on Principles</h2>
            <p className="text-text-secondary text-lg md:text-xl">
              The values that govern every feature we build and every connection we make.
            </p>
          </motion.div>
          
          <motion.div 
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {values.map((value, i) => (
              <motion.div key={value.title} variants={fadeUpInView}>
                <Card className="h-full p-8 border-border/40 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 bg-white">
                  <div className="w-14 h-14 bg-brand/30 rounded-2xl flex items-center justify-center mb-6">
                    <value.icon size={26} className="text-primary" />
                  </div>
                  <h3 className="text-xl font-bold text-text-primary mb-3">{value.title}</h3>
                  <p className="text-text-secondary leading-relaxed">{value.description}</p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-28 bg-white relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-brand/20 rounded-[100%] blur-[80px] pointer-events-none" />
        
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="max-w-3xl mx-auto bg-white/40 backdrop-blur-md border border-border/60 rounded-[3rem] p-10 md:p-16 shadow-xl"
          >
            <motion.h2 variants={fadeUpInView} className="text-4xl md:text-5xl font-bold text-text-primary mb-6 tracking-tight">
              Ready to transform your workflow?
            </motion.h2>
            <motion.p variants={fadeUpInView} className="text-xl text-text-secondary mb-10">
              Join hundreds of companies and contractors matching on Crewly. It&apos;s free to get started.
            </motion.p>
            <motion.div variants={fadeUpInView} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto h-14 px-8 text-base rounded-full shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 group gap-2">
                  Join the Marketplace <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/contact" className="w-full sm:w-auto">
                <Button variant="secondary" className="w-full sm:w-auto h-14 px-8 text-base rounded-full border border-border hover:bg-bg-main transition-colors">
                  Contact Sales
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}