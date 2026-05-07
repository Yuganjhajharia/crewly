"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc/client";
import { formatDate, formatCurrency } from "@/lib/utils";
import {
  Briefcase, Calendar, Loader2, CheckCircle, Clock,
  User, Building2, Award, TrendingUp, Users
} from "lucide-react";
import { useMemo } from "react";

export const dynamic = "force-dynamic";

export default function AssignmentsPage() {
  const { data: myBookings = [], isLoading: loadingBookings } = trpc.bookings.getMine.useQuery();
  const { data: myContractors = [], isLoading: loadingContractors } = trpc.contractors.getMine.useQuery();
  const utils = trpc.useUtils();

  const isLoading = loadingBookings || loadingContractors;

  const updateStatus = trpc.bookings.updateStatus.useMutation({
    onSuccess: () => {
      utils.bookings.getMine.invalidate();
      utils.contractors.getMine.invalidate();
      utils.contractors.getAll.invalidate();
    },
  });

  const activeAssignments = myBookings.filter((b) => b.status === "confirmed");
  const completedAssignments = myBookings.filter((b) => b.status === "completed");

  const stats = useMemo(() => {
    const totalActive = activeAssignments.length;
    const totalCompleted = completedAssignments.length;
    const assignedWorkers = myContractors.filter(
      (c) => !(c.availabilityType === "immediate" || c.isAvailable)
    ).length;

    const projectedRevenue = activeAssignments.reduce((sum, booking) => {
      const contractor = myContractors.find((c) => c.id === booking.contractorId);
      if (!contractor) return sum;
      const rate = contractor.rateAmount || contractor.dayRate || 0;
      const rateType = contractor.rateType || "daily";
      const start = new Date(booking.startDate);
      const end = new Date(booking.endDate);
      const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
      const workDays = Math.round(days * (5 / 7));
      let dailyRate = rate;
      if (rateType === "hourly") dailyRate = rate * 8;
      else if (rateType === "monthly") dailyRate = Math.round(rate / 22);
      return sum + dailyRate * Math.max(1, workDays);
    }, 0);

    return { totalActive, totalCompleted, assignedWorkers, projectedRevenue };
  }, [activeAssignments, completedAssignments, myContractors]);

  const getDaysStatus = (startDate: string | Date, endDate: string | Date) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);
    if (now < start) {
      const d = Math.ceil((start.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return `Starts in ${d} day${d === 1 ? "" : "s"}`;
    }
    const daysLeft = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return `${Math.max(0, daysLeft)} day${daysLeft === 1 ? "" : "s"} remaining`;
  };

  const getProgress = (startDate: string | Date, endDate: string | Date) => {
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    const now = Date.now();
    if (now >= end) return 100;
    if (now <= start) return 0;
    return Math.round(((now - start) / (end - start)) * 100);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-text-muted uppercase tracking-widest mb-1">Operations</p>
          <h1 className="text-2xl font-semibold text-text-primary tracking-tight">Active Assignments</h1>
          <p className="text-sm text-text-secondary mt-1">Track contractors currently deployed on client projects</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Active", value: stats.totalActive, icon: TrendingUp, bg: "bg-secondary" },
          { label: "Completed", value: stats.totalCompleted, icon: Award, bg: "bg-info" },
          { label: "Deployed", value: `${stats.assignedWorkers}/${myContractors.length}`, icon: Users, bg: "bg-brand" },
          { label: "Projected Revenue", value: formatCurrency(stats.projectedRevenue), icon: TrendingUp, bg: "bg-warning" },
        ].map((stat) => (
          <div key={stat.label} className="bg-bg-section rounded-2xl p-5 border border-border">
            <div className={`w-9 h-9 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
              <stat.icon size={17} className="text-text-primary" />
            </div>
            <p className="text-xl font-semibold text-text-primary">{stat.value}</p>
            <p className="text-xs text-text-secondary mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Active Assignments */}
      {activeAssignments.length > 0 ? (
        <div className="space-y-4">
          {activeAssignments.map((booking) => {
            const contractor = myContractors.find((c) => c.id === booking.contractorId);
            const progress = getProgress(booking.startDate, booking.endDate);
            const daysStatus = getDaysStatus(booking.startDate, booking.endDate);
            const estimatedDays = Math.max(
              1,
              Math.round(
                ((new Date(booking.endDate).getTime() - new Date(booking.startDate).getTime()) /
                  (1000 * 60 * 60 * 24)) *
                  (5 / 7)
              )
            );
            const contractorRate = contractor ? contractor.rateAmount || contractor.dayRate || 0 : 0;
            const rateType = contractor?.rateType || "daily";
            let dailyRate = contractorRate;
            if (rateType === "hourly") dailyRate = contractorRate * 8;
            else if (rateType === "monthly") dailyRate = Math.round(contractorRate / 22);
            const estimatedValue = dailyRate * estimatedDays;

            return (
              <Card key={booking.id} className="border-l-4 border-l-primary overflow-hidden">
                <div className="flex flex-col xl:flex-row gap-6">
                  <div className="flex-1">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-11 h-11 bg-bg-section rounded-xl flex items-center justify-center border border-border shrink-0">
                        <Briefcase size={18} className="text-text-secondary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-base font-semibold text-text-primary">{booking.jobTitle}</h3>
                          <Badge variant="confirmed">Active</Badge>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-sm text-text-secondary">
                          <span className="flex items-center gap-1.5">
                            <User size={13} />
                            <span className="font-medium">{booking.contractorName}</span>
                          </span>
                          {booking.clientCompany && (
                            <span className="flex items-center gap-1.5">
                              <Building2 size={13} />
                              <span>{booking.clientCompany}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Progress */}
                    <div className="pl-15 mb-4" style={{ paddingLeft: "3.75rem" }}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs text-text-muted uppercase tracking-wider">Progress</span>
                        <span className="text-xs font-semibold text-text-primary">{progress}%</span>
                      </div>
                      <div className="h-2 bg-bg-section rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-700"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Meta */}
                    <div className="flex flex-wrap gap-2" style={{ paddingLeft: "3.75rem" }}>
                      <span className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-section rounded-lg border border-border text-xs font-medium text-text-secondary">
                        <Calendar size={12} className="text-text-muted" />
                        {formatDate(booking.startDate)} – {formatDate(booking.endDate)}
                      </span>
                      <span className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-section rounded-lg border border-border text-xs font-medium text-text-secondary">
                        <Clock size={12} className="text-text-muted" />
                        {daysStatus}
                      </span>
                      {contractor && (
                        <span className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-section rounded-lg border border-border text-xs font-medium text-text-primary">
                          {formatCurrency(estimatedValue)} est.
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex xl:flex-col items-center xl:items-end justify-end gap-3 shrink-0" style={{ paddingLeft: "3.75rem" }}>
                    <Button
                      variant="secondary"
                      className="gap-2"
                      disabled={updateStatus.isPending}
                      onClick={() => updateStatus.mutate({ bookingId: booking.id, status: "completed" })}
                    >
                      {updateStatus.isPending ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <CheckCircle size={15} />
                      )}
                      Mark Complete
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-border rounded-2xl bg-bg-section/30">
          <div className="w-14 h-14 bg-bg-section rounded-2xl flex items-center justify-center mb-4 border border-border">
            <Briefcase size={24} className="text-text-muted" />
          </div>
          <h3 className="text-base font-semibold text-text-primary mb-1">No active assignments</h3>
          <p className="text-sm text-text-secondary max-w-sm">
            When you accept booking requests, deployments will appear here with progress tracking.
          </p>
        </div>
      )}

      {/* Completed History */}
      {completedAssignments.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Award size={17} className="text-text-secondary" />
            <h2 className="text-base font-semibold text-text-primary">Completed Assignments</h2>
          </div>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-bg-section border-b border-border text-xs font-medium text-text-muted uppercase tracking-wider">
                    <th className="px-5 py-3">Job Title</th>
                    <th className="px-5 py-3">Resource</th>
                    <th className="px-5 py-3 hidden md:table-cell">Client</th>
                    <th className="px-5 py-3">Duration</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {completedAssignments.map((booking) => (
                    <tr key={booking.id} className="hover:bg-bg-main/60 transition-colors">
                      <td className="px-5 py-3.5 text-sm font-medium text-text-primary">{booking.jobTitle}</td>
                      <td className="px-5 py-3.5 text-sm text-text-secondary">{booking.contractorName}</td>
                      <td className="px-5 py-3.5 text-sm text-text-secondary hidden md:table-cell">
                        {booking.clientCompany || "—"}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-text-secondary whitespace-nowrap">
                        {formatDate(booking.startDate)} – {formatDate(booking.endDate)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant="completed">Completed</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
