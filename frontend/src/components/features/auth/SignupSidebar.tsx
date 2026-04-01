"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Users, ShieldCheck, Zap } from "lucide-react";

const features = [
  {
    icon: <Zap className="text-blue-500" size={20} />,
    title: "Hire in under 1 hour",
    description: "Get matched with verified resources faster than traditional agencies."
  },
  {
    icon: <Users className="text-blue-500" size={20} />,
    title: "Verified Talent Network",
    description: "Access 500+ pre-vetted staffing providers and high-quality contractors."
  },
  {
    icon: <ShieldCheck className="text-blue-500" size={20} />,
    title: "Enterprise-grade Security",
    description: "Your data is protected with industry-standard encryption and security."
  }
];

export function SignupSidebar() {
  return (
    <div className="hidden lg:flex w-full max-w-[480px] flex-col justify-between h-full bg-primary/5 p-12 relative overflow-hidden border-r border-primary/10">
      {/* Decorative Gradient Blob */}
      <div className="absolute top-[-10%] left-[-10%] w-[300px] h-[300px] bg-primary/10 blur-[100px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[300px] h-[300px] bg-blue-400/10 blur-[100px] rounded-full" />

      <div className="relative">
        <h2 className="text-3xl font-bold text-text-primary tracking-tight mb-4">
          Join the platform powering <span className="text-primary italic font-black">Faster Hiring</span>.
        </h2>
        <p className="text-text-secondary text-lg mb-12">
          Crewly is the real-time B2B Resource Marketplace that connects companies needing skilled resources with staffing agencies.
        </p>

        <div className="space-y-8">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="flex gap-4 items-start"
            >
              <div className="w-10 h-10 bg-white shadow-sm border border-primary/10 rounded-xl flex items-center justify-center shrink-0">
                {feature.icon}
              </div>
              <div>
                <h3 className="font-semibold text-text-primary">{feature.title}</h3>
                <p className="text-sm text-text-secondary">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Trust Badge / Quote */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="relative bg-white/60 backdrop-blur-md p-6 rounded-2xl border border-primary/10 shadow-sm"
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <svg key={s} className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="text-xs font-bold text-text-muted uppercase tracking-widest">Client Testimonial</span>
        </div>
        <p className="text-sm italic text-text-primary leading-relaxed mb-4">
          "Crewly has completely transformed how we scale our engineering teams. We found a verified vendor for our construction project in under 45 minutes."
        </p>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-[10px] font-bold">JD</div>
          <div>
            <p className="text-xs font-bold text-text-primary leading-none">James D.</p>
            <p className="text-[10px] text-text-secondary leading-none mt-1">Hiring Manager, InfraCorp</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
