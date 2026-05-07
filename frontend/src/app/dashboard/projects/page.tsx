"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc/client";
import { formatDate } from "@/lib/utils";
import {
  FolderOpen, Calendar, Briefcase, User, ArrowRight,
  Clock, Building2, SearchX, Loader2, Settings2, CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/store/AuthContext";
import { useState } from "react";
import { ManageProjectSheet } from "@/components/modals/ManageProjectSheet";

export default function ProjectsPage() {
  const { activeRole } = useAuth();
  const isVendorMode = activeRole === "vendor";
  const [managingProjectId, setManagingProjectId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"active" | "history" | "upcoming">("active");
  const utils = trpc.useUtils();

  const updateStatus = trpc.bookings.updateStatus.useMutation({
    onSuccess: () => {
      utils.bookings.getMine.invalidate();
      setManagingProjectId(null);
    },
  });

  const { data: myBookings = [], isLoading } = trpc.bookings.getMine.useQuery();

  const managingProject =
    managingProjectId !== null
      ? myBookings.find((b) => b.id === managingProjectId) ?? null
      : null;

  const allConfirmed = myBookings.filter((b) => b.status === "confirmed");
  const activeProjects = allConfirmed.filter((b) => {
    const start = new Date(b.startDate);
    start.setHours(0, 0, 0, 0);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now >= start;
  });
  const upcomingProjects = allConfirmed.filter((b) => {
    const start = new Date(b.startDate);
    start.setHours(0, 0, 0, 0);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now < start;
  });
  const completedProjects = myBookings.filter(
    (b) => b.status === "completed" || b.status === "cancelled"
  );

  const getProgress = (start: Date | string, end: Date | string) => {
    const now = new Date();
    const startDate = new Date(start);
    const endDate = new Date(end);
    if (now < startDate) return 0;
    if (now > endDate) return 100;
    return Math.round(((now.getTime() - startDate.getTime()) / (endDate.getTime() - startDate.getTime())) * 100);
  };

  const getDaysStatus = (startDate: string | Date, endDate: string | Date) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);
    if (now < start) {
      return { status: "future", value: Math.ceil((start.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) };
    }
    const daysLeft = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return { status: daysLeft < 0 ? "past" : "active", value: daysLeft };
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-7 w-7 text-primary animate-spin" />
      </div>
    );
  }

  const tabs = [
    { key: "active", label: "Active", count: activeProjects.length },
    { key: "upcoming", label: "Upcoming", count: upcomingProjects.length },
    { key: "history", label: "History", count: completedProjects.length },
  ] as const;

  const currentList =
    activeTab === "active" ? activeProjects : activeTab === "upcoming" ? upcomingProjects : completedProjects;

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-text-muted uppercase tracking-widest mb-1">Engagements</p>
          <h1 className="text-2xl font-semibold text-text-primary tracking-tight">Active Projects</h1>
          <p className="text-sm text-text-secondary mt-1">Monitor and manage your ongoing resource engagements</p>
        </div>
        {!isVendorMode && (
          <Link href="/dashboard/browse">
            <Button className="gap-2">
              New Engagement <ArrowRight size={15} />
            </Button>
          </Link>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-bg-section p-1 rounded-xl border border-border w-full sm:w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.key
                ? "bg-white text-text-primary shadow-sm"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {tab.label}
            <span
              className={`text-xs px-1.5 py-0.5 rounded-md font-semibold ${
                activeTab === tab.key ? "bg-bg-section text-text-secondary" : "bg-border/60 text-text-muted"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Project Cards */}
      {activeTab !== "history" ? (
        currentList.length > 0 ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {currentList.map((project) => {
              const progress = getProgress(project.startDate, project.endDate);
              const daysInfo = getDaysStatus(project.startDate, project.endDate);

              return (
                <Card key={project.id} className="flex flex-col overflow-hidden border-t-2 border-t-primary">
                  <div className="p-6 flex-1 flex flex-col">
                    {/* Card header */}
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex gap-3">
                        <div className="w-10 h-10 rounded-xl bg-bg-section flex items-center justify-center shrink-0 border border-border">
                          <Briefcase className="text-text-secondary w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-semibold text-text-primary">{project.jobTitle}</h3>
                          {isVendorMode ? (
                            <div className="flex items-center text-xs text-text-secondary mt-0.5 gap-1.5">
                              <Building2 size={12} />
                              <span>{project.clientCompany}</span>
                            </div>
                          ) : (
                            <div className="flex items-center text-xs text-text-secondary mt-0.5 gap-1.5">
                              <User size={12} />
                              <span>{project.contractorName}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      {daysInfo.status === "past" ? (
                        <Badge variant="pending">Pending Closure</Badge>
                      ) : daysInfo.status === "future" ? (
                        <Badge variant="default">Upcoming</Badge>
                      ) : (
                        <Badge variant="confirmed">In Progress</Badge>
                      )}
                    </div>

                    {project.projectScope && (
                      <p className="text-sm text-text-secondary line-clamp-2 mb-4 flex-1">
                        {project.projectScope}
                      </p>
                    )}

                    {/* Timeline block */}
                    <div className="bg-bg-section rounded-xl p-4 border border-border mt-auto">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
                          <Calendar size={13} className="text-text-muted" />
                          {formatDate(project.startDate)}
                          <ArrowRight size={11} className="text-text-muted" />
                          {formatDate(project.endDate)}
                        </div>
                        <span className="text-xs text-text-secondary flex items-center gap-1">
                          <Clock size={12} />
                          {daysInfo.status === "future"
                            ? `in ${daysInfo.value}d`
                            : daysInfo.status === "active"
                            ? `${Math.max(0, daysInfo.value)}d left`
                            : "Ended"}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-text-muted mb-1.5">
                        <span>Progress</span>
                        <span className="font-medium text-text-primary">{progress}%</span>
                      </div>
                      <div className="h-1.5 bg-border rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-700"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-3.5 bg-bg-section/50 border-t border-border flex justify-between items-center">
                    <span className="text-xs text-text-muted">Requested {formatDate(project.createdAt)}</span>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="gap-1.5"
                      onClick={() => setManagingProjectId(project.id)}
                    >
                      <Settings2 size={14} /> Manage
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-border rounded-2xl">
            <div className="w-14 h-14 bg-bg-section rounded-2xl flex items-center justify-center mb-4 border border-border">
              <SearchX size={22} className="text-text-muted" />
            </div>
            <h3 className="text-base font-semibold text-text-primary mb-1">
              No {activeTab === "active" ? "active" : "upcoming"} projects
            </h3>
            <p className="text-sm text-text-secondary max-w-sm mb-6">
              When a booking request is accepted it will appear here.
            </p>
            <Link href={isVendorMode ? "/dashboard/requests" : "/dashboard/browse"}>
              <Button variant="secondary">
                {isVendorMode ? "View Incoming Requests" : "Find Resources to Hire"}
              </Button>
            </Link>
          </div>
        )
      ) : currentList.length > 0 ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {currentList.map((project) => (
            <Card
              key={project.id}
              className={`flex flex-col overflow-hidden opacity-80 hover:opacity-100 transition-opacity border-t-2 ${project.status === "completed" ? "border-t-success" : "border-t-error"}`}
            >
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-xl bg-bg-section flex items-center justify-center shrink-0 border border-border">
                      {project.status === "completed" ? (
                        <CheckCircle2 className="w-5 h-5 text-success" />
                      ) : (
                        <SearchX className="w-5 h-5 text-text-muted" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-text-primary">{project.jobTitle}</h3>
                      {isVendorMode ? (
                        <div className="flex items-center text-xs text-text-secondary mt-0.5 gap-1.5">
                          <Building2 size={12} /><span>{project.clientCompany}</span>
                        </div>
                      ) : (
                        <div className="flex items-center text-xs text-text-secondary mt-0.5 gap-1.5">
                          <User size={12} /><span>{project.contractorName}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <Badge variant={project.status as any}>{project.status}</Badge>
                </div>
                {project.projectScope && (
                  <p className="text-sm text-text-secondary line-clamp-2 mb-4 flex-1">{project.projectScope}</p>
                )}
                <div className="bg-bg-section rounded-xl p-3.5 border border-border mt-auto">
                  <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
                    <Calendar size={13} className="text-text-muted" />
                    {formatDate(project.startDate)}
                    <ArrowRight size={11} className="text-text-muted" />
                    {formatDate(project.endDate)}
                  </div>
                </div>
              </div>
              <div className="px-6 py-3.5 bg-bg-section/50 border-t border-border">
                <span className="text-xs text-text-muted">Requested {formatDate(project.createdAt)}</span>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-border rounded-2xl">
          <div className="w-14 h-14 bg-bg-section rounded-2xl flex items-center justify-center mb-4 border border-border">
            <FolderOpen size={22} className="text-text-muted" />
          </div>
          <h3 className="text-base font-semibold text-text-primary mb-1">No historical records</h3>
          <p className="text-sm text-text-secondary max-w-sm">
            Completed and cancelled projects will appear here.
          </p>
        </div>
      )}

      {managingProject && (
        <ManageProjectSheet
          project={managingProject}
          isVendorMode={isVendorMode}
          isLoading={updateStatus.isPending}
          onClose={() => setManagingProjectId(null)}
          onComplete={(id) => updateStatus.mutate({ bookingId: id, status: "completed" })}
          onCancel={(id) => updateStatus.mutate({ bookingId: id, status: "cancelled" })}
        />
      )}
    </div>
  );
}
