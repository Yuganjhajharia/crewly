"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { trpc } from "@/lib/trpc/client";
import { useAuth } from "@/store/AuthContext";
import { 
  UserPlus, 
  FilePlus, 
  ArrowRight,
  Sparkles,
  ChevronRight,
  Rocket
} from "lucide-react";

export function OnboardingWizard() {
  const router = useRouter();
  const { user, updateUser, isLoading } = useAuth();
  const [loadingAction, setLoadingAction] = useState<'resource' | 'requirement' | 'dashboard' | null>(null);

  const completeOnboarding = trpc.users.completeOnboarding.useMutation();

  const handleFinish = async (action: 'resource' | 'requirement' | 'dashboard') => {
    setLoadingAction(action);
    try {
      await completeOnboarding.mutateAsync();
      
      if (user) {
        updateUser({ ...user, onboardingCompleted: true });
      }

      if (action === 'resource') {
        router.push("/dashboard/add-contractor");
      } else if (action === 'requirement') {
        router.push("/dashboard/post-requirement");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      console.error(err);
      setLoadingAction(null);
    }
  };

  if (isLoading || !user || user.onboardingCompleted) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-xl">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -10 }}
          transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
          className="w-full max-w-[600px] relative"
        >
          {/* Decorative glow behind modal */}
          <div className="absolute -inset-1 bg-gradient-to-r from-primary/40 to-brand/40 blur-2xl rounded-[32px] pointer-events-none" />
          
          <div className="relative bg-white border border-border shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] rounded-[32px] overflow-hidden">
            
            {/* Header Section */}
            <div className="relative px-8 pt-12 pb-10 text-center bg-gradient-to-b from-bg-section to-white overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                <Rocket size={180} className="text-primary -rotate-12 translate-x-10 -translate-y-10" />
              </div>
              
              <div className="mx-auto w-16 h-16 bg-white shadow-sm border border-border rounded-3xl flex items-center justify-center mb-6 relative z-10 animate-in zoom-in slide-in-from-bottom-4 duration-500">
                <Sparkles size={28} className="text-primary" />
              </div>

              <h2 className="text-3xl sm:text-4xl font-black text-text-primary tracking-tight mb-3 relative z-10">
                Welcome to Crewly! 👋
              </h2>
              <p className="text-[17px] text-text-secondary leading-relaxed max-w-sm mx-auto relative z-10">
                Your account is ready. What brings you to Crewly today?
              </p>
            </div>

            {/* Actions Section */}
            <div className="px-8 pb-8 space-y-4">
              
              {/* Option 1: Resource/Bench */}
              <button
                onClick={() => handleFinish('resource')}
                disabled={loadingAction !== null}
                className="w-full flex items-center p-5 bg-white border-2 border-border hover:border-primary/40 rounded-2xl transition-all duration-300 group hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-left outline-none focus:ring-4 focus:ring-primary/20"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0 mr-5 group-hover:scale-110 transition-transform duration-300">
                  <UserPlus size={24} className="text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-text-primary mb-1">I want to list talent</h3>
                  <p className="text-[15px] text-text-secondary leading-snug">
                    Build your bench and monetize available contractors.
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-bg-section flex items-center justify-center group-hover:bg-primary group-hover:text-white text-text-muted transition-colors shrink-0">
                  {loadingAction === 'resource' ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                      <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full" />
                    </motion.div>
                  ) : (
                    <ChevronRight size={20} />
                  )}
                </div>
              </button>

              {/* Option 2: Post Requirement */}
              <button
                onClick={() => handleFinish('requirement')}
                disabled={loadingAction !== null}
                className="w-full flex items-center p-5 bg-white border-2 border-border hover:border-brand/40 rounded-2xl transition-all duration-300 group hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-left outline-none focus:ring-4 focus:ring-brand/20"
              >
                <div className="w-14 h-14 rounded-2xl bg-brand/10 flex items-center justify-center shrink-0 mr-5 group-hover:scale-110 transition-transform duration-300">
                  <FilePlus size={24} className="text-brand" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-text-primary mb-1">I need to hire</h3>
                  <p className="text-[15px] text-text-secondary leading-snug">
                    Post a requirement to find skilled resources instantly.
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-bg-section flex items-center justify-center group-hover:bg-brand group-hover:text-white text-text-muted transition-colors shrink-0">
                   {loadingAction === 'requirement' ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                      <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full" />
                    </motion.div>
                  ) : (
                    <ChevronRight size={20} />
                  )}
                </div>
              </button>

            </div>

            {/* Footer Action */}
            <div className="p-6 bg-bg-section/60 border-t border-border/80 text-center">
              <button
                onClick={() => handleFinish('dashboard')}
                disabled={loadingAction !== null}
                className="inline-flex items-center gap-2 text-[15px] font-semibold text-text-secondary hover:text-text-primary transition-colors py-2 px-5 rounded-full hover:bg-black/5"
              >
                {loadingAction === 'dashboard' ? 'Loading workspace...' : 'Skip to Dashboard'}
                <ArrowRight size={18} />
              </button>
            </div>
            
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}