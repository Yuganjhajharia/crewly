"use client";

import React, { useMemo } from "react";
import { AlertCircle, Briefcase, Zap, TrendingUp, LucideIcon } from "lucide-react";
import { trpc } from "@/lib/trpc/client";

// Simulated real-time alerts for the platform
const ALERTS = [
  { icon: Briefcase, text: "Client TechCorp just posted a requirement for Senior React Developer", color: "text-brand" },
  { icon: Zap, text: "Vendor CloudDev's bench just got proposed for a FinTech project", color: "text-[#8BA4F9]" },
  { icon: TrendingUp, text: "Demand for Data Engineers is up 24% this week", color: "text-[#6EE7B7]" },
  { icon: AlertCircle, text: "New vendor 'Apex Solutions' added 12 full-stack engineers to bench", color: "text-[#C4B5FD]" },
  { icon: Briefcase, text: "Client BuildIt hired an iOS developer in 45 minutes", color: "text-brand" },
];

export function NotificationTicker() {
  const [isHovered, setIsHovered] = React.useState(false);

  const { data: requirements, isLoading: reqLoading } = trpc.requirements.getRecentActivity.useQuery();
  const { data: contractors, isLoading: conLoading } = trpc.contractors.getAll.useQuery();

  const alerts = useMemo(() => {
    if (reqLoading || conLoading) return ALERTS;

    type AlertType = { icon: LucideIcon; text: string; color: string; date?: string | Date | null };
    const liveAlerts: AlertType[] = [];

    if (requirements && requirements.length > 0) {
      requirements.forEach((req) => {
        liveAlerts.push({
          icon: Briefcase,
          text: `Client ${req.clientCompany || "Anonymous Company"} just posted a requirement for ${req.title}`,
          color: "text-brand",
          date: req.createdAt,
        });
      });
    }

    if (contractors && contractors.length > 0) {
      const recentContractors = [...contractors]
        .sort((a, b) => {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA;
        })
        .slice(0, 5);

      recentContractors.forEach((con) => {
        liveAlerts.push({
          icon: Zap,
          text: `A vendor just added a ${con.trade || con.primarySkill || "professional"} to their bench`,
          color: "text-[#8BA4F9]",
          date: con.createdAt,
        });
      });
    }

    if (liveAlerts.length === 0) return ALERTS;

    // Sort by most recent
    liveAlerts.sort((a, b) => {
      const dateA = a.date ? new Date(a.date).getTime() : 0;
      const dateB = b.date ? new Date(b.date).getTime() : 0;
      return dateB - dateA;
    });

    // Ensure we have at least 5 alerts for a smooth ticker loop
    const displayAlerts = liveAlerts.slice(0, 5);
    while (displayAlerts.length < 5) {
      displayAlerts.push(ALERTS[displayAlerts.length]);
    }
    
    return displayAlerts.map(({ icon, text, color }) => ({ icon, text, color })); // Omit date for render
  }, [requirements, contractors, reqLoading, conLoading]);

  return (
    <div 
      className="bg-primary overflow-hidden relative w-full h-[40px] items-center select-none z-50 shrink-0"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div 
        style={{ 
          display: "flex", 
          width: "max-content", 
          height: "40px",
          animation: "ticker 45s linear infinite",
          animationPlayState: isHovered ? "paused" : "running" 
        }}
      >
        {/* We duplicate the array to create a seamless loop (50% translation) */}
        {[...alerts, ...alerts].map((alert, idx) => {
          const Icon = alert.icon;
          return (
            <div key={idx} className="flex items-center h-full gap-2 px-6 shrink-0">
              <Icon size={14} className={alert.color} />
              <span className="text-sm font-medium text-white/90 whitespace-nowrap tracking-wide">
                {alert.text}
              </span>
              <span className="text-white/20 px-4 ml-6">•</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
