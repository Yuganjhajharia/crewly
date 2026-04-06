"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc/client";
import { formatDate } from "@/lib/utils";
import {
  FolderOpen,
  Calendar,
  Briefcase,
  User,
  ArrowRight,
  Clock,
  Building2,
  Workflow,
  SearchX,
  Loader2,
  MoreHorizontal
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/store/AuthContext";
import { useState } from "react";

export default function ProjectsPage() {
  const { user, activeRole } = useAuth();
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

  // Filter projects by status and dates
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
  const completedProjects = myBookings.filter((b) => b.status === "completed" || b.status === "cancelled");

  // Calculate project progress based on date
  const getProgress = (start: Date | string, end: Date | string) => {
    const now = new Date();
    const startDate = new Date(start);
    const endDate = new Date(end);

    if (now < startDate) return 0;
    if (now > endDate) return 100;

    const totalDuration = endDate.getTime() - startDate.getTime();
    const elapsedTime = now.getTime() - startDate.getTime();
    return Math.round((elapsedTime / totalDuration) * 100);
  };

  // Determine the days remaining
  const getDaysStatus = (startDate: string | Date, endDate: string | Date) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();

    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);

    if (now < start) {
      const daysUntilStart = Math.ceil((start.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return { status: 'future', value: daysUntilStart };
    }

    const daysLeft = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysLeft < 0) return { status: 'past', value: daysLeft };
    return { status: 'active', value: daysLeft };
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-8 w-8 text-primary animate-spin mb-4" />
        <p className="text-text-secondary">Loading active projects...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center justify-center px-3 py-1 mb-3 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
            <Workflow size={14} className="mr-2" />
            Engagements
          </div>
          <h1 className="text-3xl font-bold text-text-primary tracking-tight">Active Projects</h1>
          <p className="text-text-secondary mt-1">
            Monitor and manage your ongoing resource engagements globally.
          </p>
        </div>

        {!isVendorMode && (
          <Link href="/dashboard/browse">
            <Button className="gap-2 shadow-sm rounded-xl h-11 px-6">
              New Engagement
              <ArrowRight size={16} />
            </Button>
          </Link>
        )}
      </div>

      <div className="w-full">
        <div className="mb-6 bg-border/40 p-1 w-full sm:w-auto grid grid-cols-3 rounded-xl h-auto gap-1">
          <button
            title="Active Deployments"
            onClick={() => setActiveTab("active")}
            className={`flex items-center justify-center py-2.5 rounded-lg font-semibold transition-all ${activeTab === 'active' ? 'bg-bg-card shadow-sm text-primary' : 'text-text-secondary hover:text-text-primary hover:bg-bg-section/50'}`}
          >
            Active Deployments
            <Badge variant="default" className={`ml-2 shrink-0 font-bold ${activeTab === 'active' ? 'bg-primary/20 text-primary hover:bg-primary/30' : 'bg-border text-text-muted'}`}>{activeProjects.length}</Badge>
          </button>
          <button
            title="Upcoming Engagements"
            onClick={() => setActiveTab("upcoming")}
            className={`flex items-center justify-center py-2.5 rounded-lg font-semibold transition-all ${activeTab === 'upcoming' ? 'bg-bg-card shadow-sm text-primary' : 'text-text-secondary hover:text-text-primary hover:bg-bg-section/50'}`}
          >
            Upcoming Engagements
            <Badge variant="default" className={`ml-2 shrink-0 font-bold ${activeTab === 'upcoming' ? 'bg-blue-500/20 text-blue-500 hover:bg-blue-500/30' : 'bg-border text-text-muted'}`}>{upcomingProjects.length}</Badge>
          </button>
          <button
            title="Historical Engagements"
            onClick={() => setActiveTab("history")}
            className={`flex items-center justify-center py-2.5 rounded-lg font-semibold transition-all ${activeTab === 'history' ? 'bg-bg-card shadow-sm text-primary' : 'text-text-secondary hover:text-text-primary hover:bg-bg-section/50'}`}
          >
            Historical Engagements
            <Badge variant="default" className={`ml-2 shrink-0 font-bold ${activeTab === 'history' ? 'bg-primary/20 text-primary hover:bg-primary/30' : 'bg-border text-text-muted'}`}>{completedProjects.length}</Badge>
          </button>
        </div>

        {(activeTab === "active" || activeTab === "upcoming") && (
          <div className="mt-0 outline-none w-full">
            {(activeTab === "active" ? activeProjects : upcomingProjects).length > 0 ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {(activeTab === "active" ? activeProjects : upcomingProjects).map((project) => {
                  const progress = getProgress(project.startDate, project.endDate);
                  const daysStatusInfo = getDaysStatus(project.startDate, project.endDate);

                  return (
                    <Card
                      key={project.id}
                      className="group relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-primary/30 flex flex-col"
                    >
                      {/* Top Status Border */}
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-callout" />

                      <div className="p-6 flex-1 flex flex-col">
                        {/* Header */}
                        <div className="flex items-start justify-between gap-4 mb-5">
                          <div className="flex gap-4">
                            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                              <Briefcase className="text-primary w-6 h-6" />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold text-text-primary group-hover:text-primary transition-colors">
                                {project.jobTitle}
                              </h3>
                              {/* Display resource details for clients, or client details for vendors */}
                              {isVendorMode ? (
                                <div className="flex items-center text-sm text-text-secondary mt-1 gap-2">
                                  <Building2 size={14} />
                                  <span>Client:</span>
                                  <span className="font-medium text-text-primary">{project.clientCompany}</span>
                                </div>
                              ) : (
                                <div className="flex items-center text-sm text-text-secondary mt-1 gap-2">
                                  <User size={14} />
                                  <span>Resource:</span>
                                  <span className="font-medium text-text-primary">{project.contractorName}</span>
                                  <Badge variant="default" className="ml-1 text-[10px] uppercase font-bold px-2 py-0 h-4">
                                    {project.contractorTrade}
                                  </Badge>
                                </div>
                              )}
                            </div>
                          </div>
                          {daysStatusInfo.status === 'past' ? (
                            <Badge variant="default" className="bg-amber-500/10 text-amber-600 uppercase text-xs font-bold tracking-wider px-3 shadow-sm border border-amber-500/20">
                              Pending Closure
                            </Badge>
                          ) : daysStatusInfo.status === 'future' ? (
                            <Badge variant="default" className="bg-blue-500/10 text-blue-600 uppercase text-xs font-bold tracking-wider px-3 shadow-sm border border-blue-500/20">
                              Upcoming
                            </Badge>
                          ) : (
                            <Badge variant="available" className="bg-success-bg text-success uppercase text-xs font-bold tracking-wider px-3 shadow-sm border border-success/20">
                              In Progress
                            </Badge>
                          )}
                        </div>

                        {/* Scope Details */}
                        <p className="text-sm text-text-secondary line-clamp-2 mb-6 flex-1">
                          {project.projectScope}
                        </p>

                        {/* Timeline & Progress */}
                        <div className="bg-bg-section rounded-xl p-4 mt-auto border border-border/50">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex flex-col">
                              <span className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">Timeline</span>
                              <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
                                <Calendar size={14} className="text-primary" />
                                {formatDate(project.startDate)}
                                <ArrowRight size={12} className="text-text-muted" />
                                {formatDate(project.endDate)}
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1 block">
                                {daysStatusInfo.status === 'past' ? 'Status' : 'Time Left'}
                              </span>
                              <div className={`flex items-center justify-end gap-1.5 text-sm font-semibold ${daysStatusInfo.status === 'past' ? 'text-success' : daysStatusInfo.status === 'future' ? 'text-blue-500' : 'text-callout'}`}>
                                {daysStatusInfo.status !== 'past' && <Clock size={14} />}
                                {daysStatusInfo.status === 'future'
                                  ? `Starts in ${daysStatusInfo.value} day${daysStatusInfo.value === 1 ? '' : 's'}`
                                  : daysStatusInfo.status === 'active'
                                    ? (daysStatusInfo.value === 0 ? "Ending Today" : `${daysStatusInfo.value} days`)
                                    : "Timeline Completed"}
                              </div>
                            </div>
                          </div>

                          {/* Progress Bar */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-xs font-medium">
                              <span className="text-text-secondary">Progress</span>
                              <span className="text-primary">{progress}%</span>
                            </div>
                            <div className="h-2 w-full bg-border rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary rounded-full transition-all duration-1000 ease-out"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="px-6 py-4 bg-bg-section/50 border-t border-border flex justify-between items-center min-h-[68px]">
                        <span className="text-xs text-text-muted font-medium">
                          Requested on {formatDate(project.createdAt)}
                        </span>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="secondary"
                              size="sm"
                              className="font-semibold px-4 h-9 shadow-sm hover:border-primary/30"
                            >
                              Manage Project <MoreHorizontal className="ml-2 w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-[180px] p-2 bg-bg-card border border-border shadow-xl rounded-xl">
                            <DropdownMenuItem
                              className="text-success font-medium focus:bg-success/10 cursor-pointer rounded-lg px-3 py-2"
                              onClick={() => {
                                if (confirm("Mark this project as fully completed?")) {
                                  updateStatus.mutate({ bookingId: project.id, status: "completed" });
                                }
                              }}
                            >
                              Complete Project
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-danger font-medium focus:bg-danger/10 cursor-pointer rounded-lg px-3 py-2"
                              onClick={() => {
                                if (confirm("Are you sure you want to cancel this project?")) {
                                  updateStatus.mutate({ bookingId: project.id, status: "cancelled" });
                                }
                              }}
                            >
                              Cancel Project
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed border-2 bg-transparent shadow-none hover:border-primary/40 hover:bg-bg-section/30 transition-all duration-300">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                  <SearchX size={32} className="text-primary" />
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-2">
                  No {activeTab === "active" ? "active" : "upcoming"} projects found
                </h3>
                <p className="text-text-secondary max-w-md mb-8">
                  You don't have any {activeTab === "active" ? "ongoing" : "upcoming"} resource engagements right now. When a booking request is accepted, it will appear here.
                </p>
                <Link href={isVendorMode ? "/dashboard/requests" : "/dashboard/browse"}>
                  <Button className="h-12 px-8 rounded-full shadow-md hover:shadow-lg transition-transform hover:-translate-y-0.5">
                    {isVendorMode ? "View Incoming Requests" : "Find resources to Hire"}
                  </Button>
                </Link>
              </Card>
            )}
          </div>
        )}

        {activeTab === "history" && (
          <div className="mt-0 outline-none w-full">
            {completedProjects.length > 0 ? (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {completedProjects.map((project) => {
                  return (
                    <Card
                      key={project.id}
                      className="group relative overflow-hidden transition-all duration-300 flex flex-col opacity-80 hover:opacity-100 hover:shadow-lg bg-bg-section/30 hover:bg-bg-card"
                    >
                      <div className={`absolute top-0 left-0 w-full h-1 ${project.status === 'completed' ? 'bg-success' : 'bg-danger'}`} />

                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex items-start justify-between gap-4 mb-5">
                          <div className="flex gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${project.status === 'completed' ? 'bg-success/10' : 'bg-danger/10'}`}>
                              {project.status === 'completed' ? (
                                <CheckCircle2 className="text-success w-6 h-6" />
                              ) : (
                                <SearchX className="text-danger w-6 h-6" />
                              )}
                            </div>
                            <div>
                              <h3 className="text-xl font-bold text-text-primary">
                                {project.jobTitle}
                              </h3>
                              {isVendorMode ? (
                                <div className="flex items-center text-sm text-text-secondary mt-1 gap-2">
                                  <Building2 size={14} />
                                  <span>Client:</span>
                                  <span className="font-medium text-text-primary">{project.clientCompany}</span>
                                </div>
                              ) : (
                                <div className="flex items-center text-sm text-text-secondary mt-1 gap-2">
                                  <User size={14} />
                                  <span>Resource:</span>
                                  <span className="font-medium text-text-primary">{project.contractorName}</span>
                                  <Badge variant="default" className="ml-1 text-[10px] uppercase font-bold px-2 py-0 h-4">
                                    {project.contractorTrade}
                                  </Badge>
                                </div>
                              )}
                            </div>
                          </div>
                          <Badge variant="default" className={`uppercase text-xs font-bold tracking-wider px-3 shadow-sm ${project.status === 'completed' ? 'bg-success/10 text-success border-success/20' : 'bg-danger/10 text-danger border-danger/20'}`}>
                            {project.status}
                          </Badge>
                        </div>

                        <p className="text-sm text-text-secondary line-clamp-2 mb-6 flex-1">
                          {project.projectScope}
                        </p>

                        <div className="bg-bg-section rounded-xl p-4 mt-auto border border-border/50">
                          <div className="flex flex-col">
                            <span className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">Timeline Executed</span>
                            <div className="flex items-center gap-2 text-sm font-medium text-text-primary opacity-80">
                              <Calendar size={14} />
                              {formatDate(project.startDate)}
                              <ArrowRight size={12} className="text-text-muted" />
                              {formatDate(project.endDate)}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="px-6 py-4 bg-bg-section/50 border-t border-border flex justify-between items-center min-h-[68px]">
                        <span className="text-xs text-text-muted font-medium">
                          Requested on {formatDate(project.createdAt)}
                        </span>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed border-2 bg-transparent shadow-none hover:border-primary/40 transition-all duration-300">
                <div className="w-16 h-16 bg-border/20 rounded-full flex items-center justify-center mb-6">
                  <FolderOpen size={24} className="text-text-muted" />
                </div>
                <h3 className="text-lg font-bold text-text-primary mb-2">
                  No historical records
                </h3>
                <p className="text-sm text-text-secondary max-w-md">
                  You haven't completed any projects yet. Work history will appear here over time.
                </p>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
