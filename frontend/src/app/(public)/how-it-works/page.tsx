"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  UserPlus,
  Search,
  Users,
  Send,
  CheckCircle,
  Building2,
  ArrowRight,
  Briefcase,
  TrendingUp,
} from "lucide-react";
import { motion } from "framer-motion";

const steps = [
  {
    icon: UserPlus,
    title: "Create Your Account",
    description: "Sign up and set up your unified company profile in less than 2 minutes.",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: Users,
    title: "Build Your Bench",
    description: "List your available resources with their trade, skills, certifications, day rate, and location.",
    color: "bg-emerald-100 text-emerald-600",
  },
  {
    icon: Search,
    title: "Find the Right Talent",
    description: "Browse available resources instantly by trade, skills, location, and rate.",
    color: "bg-orange-100 text-orange-600",
  },
  {
    icon: Send,
    title: "Request & Book",
    description: "Submit project details and booking requests seamlessly. Track everything from your dashboard.",
    color: "bg-purple-100 text-purple-600",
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
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 },
};

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden bg-bg-section pt-24 pb-32">
        <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-700/25 dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.5))]" />
        
        <div className="relative max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-brand text-sm font-bold text-text-primary mb-6 shadow-sm">
              How It Works
            </span>
          </motion.div>
          
          <motion.h1 
            className="text-4xl md:text-6xl font-extrabold text-text-primary tracking-tight mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Simple, fast, <span className="bg-brand text-text-primary px-3 py-1 rounded-xl inline-block -rotate-2">transparent</span>
          </motion.h1>
          
          <motion.p 
            className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Crewly provides a unified platform to manage your workforce and hire external talent.
            Everything you need in one place.
          </motion.p>
        </div>
      </section>

      {/* Unified Journey */}
      <section className="py-24 bg-white relative">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <motion.div 
            className="flex flex-col items-center mb-16 text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="w-16 h-16 bg-white border border-brand shadow-md rounded-2xl flex items-center justify-center mb-6">
              <Building2 size={32} className="text-text-primary" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-4">Your Complete Talent Platform</h2>
            <p className="text-text-secondary max-w-2xl mx-auto text-lg">
              Follow these simple steps to streamline your operations and grow your business with our unified networking ecosystem.
            </p>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            {/* Connecting line for lg screens */}
            <div className="hidden lg:block absolute top-[4.5rem] left-[10%] right-[10%] h-0.5 bg-gray-200 -z-10" />

            {steps.map((step, index) => (
              <motion.div key={step.title} variants={itemVariants} className="relative">
                <Card className="h-full border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 p-8 rounded-2xl bg-white group hover:-translate-y-1">
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-white rounded-full border-4 border-gray-50 flex items-center justify-center text-lg font-bold text-gray-400 z-10">
                    {index + 1}
                  </div>
                  
                  <div className={`w-16 h-16 ${step.color} rounded-2xl flex items-center justify-center mb-6 mx-auto mt-4 group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
                    <step.icon size={28} />
                  </div>
                  
                  <h3 className="text-xl font-bold text-text-primary mb-3 text-center group-hover:text-brand transition-colors">{step.title}</h3>
                  <p className="text-base text-text-secondary leading-relaxed text-center">{step.description}</p>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="py-24 bg-gray-50 border-y border-gray-100">
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl font-bold text-text-primary mb-6">Built for Modern Contractors</h2>
              <ul className="space-y-6">
                <li className="flex gap-4">
                  <div className="w-12 h-12 bg-brand rounded-xl shadow-sm flex items-center justify-center shrink-0 border border-brand/50">
                    <Briefcase className="text-text-primary" size={24} />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-text-primary mb-1">Centralized Workforce Management</h4>
                    <p className="text-text-secondary">Keep track of your entire team&apos;s availability, skills, and current deployments in one intuitive dashboard.</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <div className="w-12 h-12 bg-brand rounded-xl shadow-sm flex items-center justify-center shrink-0 border border-brand/50">
                    <TrendingUp className="text-text-primary" size={24} />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-text-primary mb-1">Maximize Utilization</h4>
                    <p className="text-text-secondary">Minimize bench time by seamlessly connecting your available resources to projects that match their expertise.</p>
                  </div>
                </li>
              </ul>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative lg:ml-10"
            >
              <div className="absolute inset-0 bg-brand/30 rounded-[2.5rem] blur-2xl -z-10 transform scale-95 translate-y-4" />
              <div className="bg-white border border-neutral-100 shadow-xl rounded-[2rem] p-10 relative overflow-hidden group">
                 {/* Decorative background element */}
                 <div className="absolute -right-16 -top-16 text-neutral-900 opacity-[0.03] group-hover:scale-110 group-hover:rotate-12 transition-transform duration-700 pointer-events-none">
                    <Search size={240} strokeWidth={1.5} />
                 </div>
                 
                 <div className="relative z-10 flex flex-col items-center text-center">
                   <div className="w-16 h-16 bg-bg-section border border-neutral-200 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                     <Search className="text-text-primary" size={28} />
                   </div>
                   
                   <h3 className="text-3xl font-extrabold text-text-primary mb-4 tracking-tight">Stop Wasting Time</h3>
                   <p className="text-lg text-text-secondary leading-relaxed mb-10 max-w-[18rem]">
                     Access our curated pool of available talent instantly and grow your business today.
                   </p>
                   
                   <div className="flex justify-center flex-wrap gap-3">
                       <span className="px-5 py-2.5 bg-text-primary text-white rounded-xl text-sm font-semibold shadow-md">Skilled Trades</span>
                       <span className="px-5 py-2.5 bg-neutral-50 border border-neutral-200 text-neutral-700 rounded-xl text-sm font-medium shadow-sm hover:bg-neutral-100 transition-colors">Engineers</span>
                       <span className="px-5 py-2.5 bg-neutral-50 border border-neutral-200 text-neutral-700 rounded-xl text-sm font-medium shadow-sm hover:bg-neutral-100 transition-colors">Project Managers</span>
                   </div>
                 </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="max-w-[1000px] mx-auto px-4 md:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Card className="bg-brand overflow-hidden relative border border-brand/50 shadow-2xl">
              <div className="absolute inset-0 opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay"></div>
              <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/40 rounded-full blur-3xl"></div>
              
              <div className="relative p-10 md:p-16 flex flex-col md:flex-row items-center gap-8 md:gap-12 z-10">
                <div className="w-20 h-20 bg-white shadow-sm rounded-3xl flex items-center justify-center shrink-0 border border-black/5">
                  <CheckCircle size={36} className="text-text-primary" />
                </div>
                
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-3xl font-bold text-text-primary mb-4">
                    Ready to transform how you work?
                  </h3>
                  <p className="text-text-body text-lg md:text-xl font-medium max-w-xl leading-relaxed">
                    Join a dynamic network of companies building their bench and expanding their capabilities without limits.
                  </p>
                </div>
                
                <Link href="/signup">
                  <Button size="lg" className="gap-2 shrink-0 bg-text-primary text-white hover:bg-black h-14 px-8 text-lg font-semibold shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
                    Get Started Now
                    <ArrowRight size={20} />
                  </Button>
                </Link>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>
    </div>
  );
}