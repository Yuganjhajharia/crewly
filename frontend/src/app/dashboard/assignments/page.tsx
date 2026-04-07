"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc/client";
import { formatDate, formatCurrency } from "@/lib/utils";
import {
  Briefcase, Calendar, Loader2, CheckCircle, Clock,
  User, Building2, MapPin, ArrowRight, Award,
  TrendingUp, Users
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
    const assignedWorkers = myContractors.filter(c => !(c.availabilityType === 'immediate' || c.isAvailable)).length;

    // Calculate total projected revenue
    const projectedRevenue = activeAssignments.reduce((sum, booking) => {
      const contractor = myContractors.find(c => c.id === booking.contractorId);
      if (!contractor) return sum;
      const rate = contractor.rateAmount || contractor.dayRate || 0;
      const rateType = contractor.rateType || 'daily';
      const start = new Date(booking.startDate);
      const end = new Date(booking.endDate);
      const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
      const workDays = Math.round(days * (5 / 7));

      // Normalize rate to per-day for calculation
      let dailyRate = rate;
      if (rateType === 'hourly') dailyRate = rate * 8;
      else if (rateType === 'monthly') dailyRate = Math.round(rate / 22);

      return sum + dailyRate * Math.max(1, workDays);
    }, 0);

    return { totalActive, totalCompleted, assignedWorkers, projectedRevenue };
  }, [activeAssignments, completedAssignments, myContractors]);

  // Calculate days remaining or days until start
  const getDaysStatus = (startDate: string | Date, endDate: string | Date) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();

    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);

    if (now < start) {
      const daysUntilStart = Math.ceil((start.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return `Starts in ${daysUntilStart} day${daysUntilStart === 1 ? '' : 's'}`;
    }

    const daysLeft = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return `${Math.max(0, daysLeft)} day${daysLeft === 1 ? '' : 's'} remaining`;
  };

  // Calculate progress percentage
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
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-primary/20 rounded-full"></div>
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
        </div>
        <p className="text-text-secondary font-medium mt-4 animate-pulse">Loading assignments...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-3 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest">
          <Briefcase size={14} /> Operations
        </div>
        <h1 className="text-3xl font-bold text-text-primary tracking-tight">Active Assignments</h1>
        <p className="text-text-secondary mt-1 text-lg">
          Track your contractors currently deployed on client projects.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Active", value: stats.totalActive, icon: TrendingUp, bg: "bg-emerald-50", color: "text-emerald-600", border: "border-emerald-200" },
          { label: "Completed", value: stats.totalCompleted, icon: Award, bg: "bg-blue-50", color: "text-blue-600", border: "border-blue-200" },
          { label: "Deployed", value: `${stats.assignedWorkers}/${myContractors.length}`, icon: Users, bg: "bg-purple-50", color: "text-purple-600", border: "border-purple-200" },
          { label: "Projected Revenue", value: formatCurrency(stats.projectedRevenue), icon: TrendingUp, bg: "bg-amber-50", color: "text-amber-600", border: "border-amber-200" },
        ].map((stat) => (
          <Card key={stat.label} className={`flex items-center gap-4 border ${stat.border} ${stat.bg}/30 shadow-sm`}>
            <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center shrink-0`}>
              <stat.icon size={22} className={stat.color} />
            </div>
            <div>
              <p className="text-xl font-bold text-text-primary">{stat.value}</p>
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">{stat.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Active Assignments */}
      {activeAssignments.length > 0 ? (
        <div className="space-y-4">
          {activeAssignments.map((booking, index) => {
            const contractor = myContractors.find(c => c.id === booking.contractorId);
            const progress = getProgress(booking.startDate, booking.endDate);
            const daysStatus = getDaysStatus(booking.startDate, booking.endDate);
            const estimatedDays = Math.max(1, Math.round(((new Date(booking.endDate).getTime() - new Date(booking.startDate).getTime()) / (1000 * 60 * 60 * 24)) * (5 / 7)));
            const contractorRate = contractor ? (contractor.rateAmount || contractor.dayRate || 0) : 0;
            const rateType = contractor?.rateType || 'daily';
            let dailyRate = contractorRate;
            if (rateType === 'hourly') dailyRate = contractorRate * 8;
            else if (rateType === 'monthly') dailyRate = Math.round(contractorRate / 22);
            const estimatedValue = dailyRate * estimatedDays;

            return (
              <Card
                key={booking.id}
                className="border-l-4 border-l-emerald-500 hover:shadow-lg transition-all duration-300 overflow-hidden group"
              >
                <div className="flex flex-col xl:flex-row gap-6">
                  {/* Main Info */}
                  <div className="flex-1">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center border border-emerald-200 shrink-0">
                        <Briefcase size={20} className="text-emerald-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-lg font-bold text-text-primary group-hover:text-primary transition-colors">
                            {booking.jobTitle}
                          </h3>
                          <Badge variant="confirmed">Active</Badge>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-text-secondary">
                          <span className="flex items-center gap-1.5">
                            <User size={13} />
                            <span className="font-semibold">{booking.contractorName}</span>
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

                    {/* Progress Bar */}
                    <div className="pl-16 mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Progress</span>
                        <span className="text-xs font-bold text-text-primary">{progress}%</span>
                      </div>
                      <div className="h-2.5 bg-bg-main rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-1000 ease-out"
                          style={{
                            width: `${progress}%`,
                            background: progress > 80
                              ? 'linear-gradient(90deg, #10b981, #059669)'
                              : progress > 50
                                ? 'linear-gradient(90deg, #3b82f6, #2563eb)'
                                : 'linear-gradient(90deg, #f59e0b, #d97706)',
                          }}
                        />
                      </div>
                    </div>

                    {/* Meta Info */}
                    <div className="flex flex-wrap gap-3 pl-16 text-sm">
                      <span className="flex items-center gap-1.5 px-3 py-1 bg-bg-section rounded-lg border border-border/50">
                        <Calendar size={14} className="text-primary" />
                        <span className="font-medium">{formatDate(booking.startDate)} – {formatDate(booking.endDate)}</span>
                      </span>
                      <span className="flex items-center gap-1.5 px-3 py-1 bg-bg-section rounded-lg border border-border/50">
                        <Clock size={14} className="text-text-muted" />
                        <span className="font-medium">{daysStatus}</span>
                      </span>
                      {contractor && (
                        <span className="flex items-center gap-1.5 px-3 py-1 bg-bg-section rounded-lg border border-border/50">
                          <span className="font-bold text-text-primary">{formatCurrency(estimatedValue)}</span>
                          <span className="text-text-muted">est. value</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action */}
                  <div className="flex xl:flex-col items-center xl:items-end justify-end gap-3 shrink-0 pl-16 xl:pl-0">
                    <Button
                      variant="secondary"
                      className="gap-2 h-11 px-6 border border-border shadow-sm hover:border-emerald-300 hover:text-emerald-600 hover:bg-emerald-50 transition-all font-bold"
                      disabled={updateStatus.isPending}
                      onClick={() => updateStatus.mutate({ bookingId: booking.id, status: "completed" })}
                    >
                      {updateStatus.isPending ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <CheckCircle size={16} />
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
        <Card className="flex flex-col items-center justify-center p-16 text-center border-dashed border-2 bg-transparent shadow-none">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <Briefcase size={40} className="text-primary" />
          </div>
          <h3 className="text-2xl font-bold text-text-primary mb-2">No active assignments</h3>
          <p className="text-text-secondary max-w-md mb-6 text-lg">
            When you accept booking requests, your active deployments will appear here with progress tracking.
          </p>
        </Card>
      )}

      {/* Completed History */}
      {completedAssignments.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
            <Award size={20} className="text-blue-600" /> Completed Assignments
          </h2>
          <Card className="overflow-hidden border-border/50 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-bg-section/50 border-b border-border text-xs font-bold text-text-secondary uppercase tracking-wider">
                    <th className="p-4 pl-6 whitespace-nowrap">Job Title</th>
                    <th className="p-4 whitespace-nowrap">Resource</th>
                    <th className="p-4 whitespace-nowrap hidden md:table-cell">Client</th>
                    <th className="p-4 whitespace-nowrap">Duration</th>
                    <th className="p-4 whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {completedAssignments.map((booking) => (
                    <tr key={booking.id} className="hover:bg-bg-main/50 transition-colors">
                      <td className="p-4 pl-6">
                        <span className="text-sm font-bold text-text-primary">{booking.jobTitle}</span>
                      </td>
                      <td className="p-4 text-sm text-text-secondary font-medium">{booking.contractorName}</td>
                      <td className="p-4 text-sm text-text-secondary hidden md:table-cell">{booking.clientCompany || '—'}</td>
                      <td className="p-4 text-sm text-text-secondary whitespace-nowrap">
                        {formatDate(booking.startDate)} – {formatDate(booking.endDate)}
                      </td>
                      <td className="p-4">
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
