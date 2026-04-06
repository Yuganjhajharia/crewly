"use client";

import React, { useMemo } from "react";
import { Zap, Briefcase, TrendingUp, CheckCircle2, LucideIcon } from "lucide-react";
import { trpc } from "@/lib/trpc/client";

// Simulated real-time alerts with theme-aligned styling
const ALERTS = [
  { icon: Briefcase, text: "Client TechCorp just posted a requirement for Senior React Developer", highlight: "TechCorp" },
  { icon: Zap, text: "Vendor CloudDev's bench just got proposed for a FinTech project", highlight: "CloudDev" },
  { icon: TrendingUp, text: "Demand for Data Engineers is up 24% this week", highlight: "Data Engineers" },
  { icon: CheckCircle2, text: "Apex Solutions added 12 full-stack engineers to their bench", highlight: "12 engineers" },
  { icon: Briefcase, text: "Client BuildIt hired an iOS developer in 45 minutes", highlight: "45 minutes" },
];

export function NotificationTicker() {
  const [isHovered, setIsHovered] = React.useState(false);

  const { data: requirements, isLoading: reqLoading } = trpc.requirements.getRecentActivity.useQuery();
  const { data: contractors, isLoading: conLoading } = trpc.contractors.getAll.useQuery();

  const alerts = useMemo(() => {
    if (reqLoading || conLoading) return ALERTS;

    type AlertType = { icon: LucideIcon; text: string; highlight?: string; date?: string | Date | null };
    const liveAlerts: AlertType[] = [];

    if (requirements && requirements.length > 0) {
      requirements.forEach((req) => {
        liveAlerts.push({
          icon: Briefcase,
          text: `Client '${req.clientCompany || "Anonymous Company"}' posted a new requirement: ${req.title}`,
          highlight: req.clientCompany || "New Client",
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
          text: `Vendor added a ${con.primarySkill || con.trade || "professional"} to their bench network`,
          highlight: con.primarySkill || con.trade || "New Talent",
          date: con.createdAt,
        });
      });
    }

    if (liveAlerts.length === 0) return ALERTS;

    liveAlerts.sort((a, b) => {
      const dateA = a.date ? new Date(a.date).getTime() : 0;
      const dateB = b.date ? new Date(b.date).getTime() : 0;
      return dateB - dateA;
    });

    const displayAlerts = liveAlerts.slice(0, 5);
    while (displayAlerts.length < 5) {
      displayAlerts.push(ALERTS[displayAlerts.length]);
    }
    
    return displayAlerts.map(({ icon, text, highlight }) => ({ icon, text, highlight }));
  }, [requirements, contractors, reqLoading, conLoading]);

  return (
    <div 
      className="bg-white border-b border-neutral-200 overflow-hidden relative w-full h-[52px] items-center select-none z-50 shrink-0 hidden md:flex shadow-[0_4px_24px_-12px_rgba(0,0,0,0.05)]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Gradients to fade ticker edges cleanly */}
      <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-white via-white/80 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-white via-white/80 to-transparent z-10 pointer-events-none" />
      
      <div 
        style={{ 
          display: "flex", 
          width: "max-content", 
          height: "52px",
          animation: "ticker 40s linear infinite",
          animationPlayState: isHovered ? "paused" : "running" 
        }}
      >
        {[...alerts, ...alerts].map((alert, idx) => {
          const Icon = alert.icon;
          // Splitting text to bold the highlight part if it exists
          const parts = alert.highlight ? alert.text.split(alert.highlight) : [alert.text];

          return (
            <div key={idx} className="flex items-center h-full px-5 shrink-0 group">
              <div className="flex items-center gap-3 px-4 py-2 rounded-full border border-neutral-100 bg-white shadow-sm transition-all duration-300 group-hover:shadow-md group-hover:border-brand/40 group-hover:bg-brand/5 group-hover:-translate-y-[1px]">
                <div className="p-1.5 rounded-full bg-brand/20 text-text-primary">
                  <Icon size={14} strokeWidth={2.5} />
                </div>
                <span className="text-[13px] font-medium text-text-secondary tracking-tight">
                  {parts.length > 1 ? (
                    <>
                      {parts[0]}
                      <span className="font-bold text-text-primary relative inline-block px-1">
                        {/* Custom underline highlight effect on hover */}
                        <span className="absolute bottom-0 left-0 w-full h-[4px] bg-brand/40 -z-10 rounded-sm scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300"></span>
                        {alert.highlight}
                      </span>
                      {parts[1]}
                    </>
                  ) : (
                    alert.text
                  )}
                </span>
              </div>
              <div className="flex items-center justify-center w-8">
                 {/* Diamond separator instead of plain dots */}
                 <div className="w-1.5 h-1.5 bg-neutral-200 rotate-45 group-hover:bg-brand/60 transition-colors duration-300 ml-4" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
