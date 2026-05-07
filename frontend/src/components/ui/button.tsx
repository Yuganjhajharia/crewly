"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer",
        "rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary/50",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        {
          "bg-primary text-text-white hover:bg-primary-hover": variant === "primary",
          "bg-transparent border border-border text-text-primary hover:bg-bg-main": variant === "secondary",
          "bg-transparent text-text-primary hover:bg-bg-main": variant === "ghost",
          "bg-red-600 text-white hover:bg-red-700": variant === "danger",
          "bg-transparent border border-primary/20 text-primary hover:bg-primary hover:text-white": variant === "outline",
        },
        {
          "h-9 px-4 text-sm": size === "sm",
          "h-11 px-5 text-base": size === "md",
          "h-12 px-6 text-lg": size === "lg",
        },
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
