"use client";

import React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface EmptyStateProps {
  title: string;
  description: string;
  imageSrc: string;
  imageAlt?: string;
  primaryAction?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({
  title,
  description,
  imageSrc,
  imageAlt = "Empty state illustration",
  primaryAction,
  secondaryAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative w-64 h-64 md:w-80 md:h-80 mb-8"
      >
        {/* Subtle background glow */}
        <div className="absolute inset-0 bg-primary/10 rounded-full blur-3xl -z-10 animate-pulse duration-[3000ms]" />
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          className="object-contain drop-shadow-xl mix-blend-multiply"
          priority
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="max-w-md w-full space-y-4"
      >
        <h3 className="text-2xl md:text-3xl font-black text-text-primary tracking-tight">
          {title}
        </h3>
        <p className="text-text-secondary text-base md:text-lg leading-relaxed">
          {description}
        </p>

        {(primaryAction || secondaryAction) && (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            {primaryAction && (
              <Button
                onClick={primaryAction.onClick}
                className="w-full sm:w-auto px-8 h-12 text-base font-bold shadow-md hover:shadow-lg transition-all"
              >
                {primaryAction.icon && (
                  <span className="mr-2">{primaryAction.icon}</span>
                )}
                {primaryAction.label}
              </Button>
            )}
            {secondaryAction && (
              <Button
                variant="secondary"
                onClick={secondaryAction.onClick}
                className="w-full sm:w-auto px-6 h-12 text-base font-semibold border-2 border-transparent hover:border-border transition-all"
              >
                {secondaryAction.label}
              </Button>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
