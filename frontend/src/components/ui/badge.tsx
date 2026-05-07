import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  variant?: "available" | "assigned" | "archived" | "pending" | "confirmed" | "declined" | "completed" | "cancelled" | "default" | "secondary";
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<string, string> = {
  available: "bg-success-bg text-green-800",
  assigned: "bg-warning text-yellow-800",
  archived: "bg-gray-200 text-gray-600",
  pending: "bg-warning text-yellow-800",
  confirmed: "bg-success-bg text-green-800",
  declined: "bg-error text-red-800",
  completed: "bg-secondary text-emerald-800",
  secondary: "bg-secondary text-emerald-800",
  cancelled: "bg-gray-200 text-gray-600",
  default: "bg-bg-main text-text-secondary",
};

export function Badge({ variant = "default", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 rounded-full text-xs font-medium",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
