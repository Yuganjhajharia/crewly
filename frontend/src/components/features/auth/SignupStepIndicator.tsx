"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SignupStepIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

export function SignupStepIndicator({ currentStep, totalSteps }: SignupStepIndicatorProps) {
  return (
    <div className="flex items-center justify-between w-full mb-8">
      {Array.from({ length: totalSteps }).map((_, i) => (
        <div key={i} className="flex-1 flex items-center">
          <div className="relative">
            <motion.div
              initial={false}
              animate={{
                backgroundColor: i + 1 <= currentStep ? "var(--color-primary)" : "var(--color-border)",
                scale: i + 1 === currentStep ? 1.2 : 1,
              }}
              className={cn(
                "w-3 h-3 rounded-full transition-colors duration-300",
                i + 1 < currentStep ? "bg-primary" : "bg-border"
              )}
            />
            {i + 1 === currentStep && (
              <motion.div
                layoutId="active-step-glow"
                className="absolute inset-0 bg-primary/20 rounded-full blur-[4px]"
              />
            )}
          </div>
          {i < totalSteps - 1 && (
            <div className="flex-1 h-[2px] mx-2 bg-border relative overflow-hidden rounded-full">
              <motion.div
                initial={false}
                animate={{
                  width: i + 1 < currentStep ? "100%" : "0%",
                }}
                transition={{ duration: 0.5 }}
                className="absolute top-0 left-0 h-full bg-primary"
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
