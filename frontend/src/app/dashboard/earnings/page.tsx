"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc/client";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart3, Briefcase, Loader2, IndianRupee,
  Users, Clock, Wallet
} from "lucide-react";

export default function EarningsPage() {
  const { data: myBookings = [], isLoading: loadingBookings } = trpc.bookings.getMine.useQuery();
  const { data: myContractors = [], isLoading: loadingContractors } = trpc.contractors.getMine.useQuery();

  const isLoading = loadingBookings || loadingContractors;

  const stats = useMemo(() => {
    const confirmedBookings = myBookings.filter(
      (b) => b.status === "confirmed" || b.status === "completed"
    );
    const pendingBookings = myBookings.filter((b) => b.status === "pending");

    const getEstimatedEarnings = (booking: (typeof myBookings)[0]) => {
      const contractor = myContractors.find((c) => c.id === booking.contractorId);
      if (!contractor) return 0;
      const rate = contractor.rateAmount || contractor.dayRate || 0;
      const rateType = contractor.rateType || "daily";
      let dailyRate = rate;
      if (rateType === "hourly") dailyRate = rate * 8;
      else if (rateType === "monthly") dailyRate = Math.round(rate / 22);
      const start = new Date(booking.startDate);
      const end = new Date(booking.endDate);
      const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
      const workDays = Math.round(days * (5 / 7));
      return dailyRate * Math.max(1, workDays);
    };

    const totalEarnings = confirmedBookings.reduce((sum, b) => sum + getEstimatedEarnings(b), 0);
    const pendingEarnings = pendingBookings.reduce((sum, b) => sum + getEstimatedEarnings(b), 0);
    const avgBookingValue =
      confirmedBookings.length > 0 ? Math.round(totalEarnings / confirmedBookings.length) : 0;
    const totalContractors = myContractors.length;
    const assignedCount = myContractors.filter(
      (c) => !(c.availabilityType === "immediate" || c.isAvailable)
    ).length;
    const utilizationRate =
      totalContractors > 0 ? Math.round((assignedCount / totalContractors) * 100) : 0;

    return {
      totalEarnings, pendingEarnings, avgBookingValue, utilizationRate,
      totalContractors, assignedCount,
      confirmedCount: confirmedBookings.length,
      pendingCount: pendingBookings.length,
      getEstimatedEarnings,
    };
  }, [myBookings, myContractors]);

  const tradeStats = useMemo(() => {
    const tradeMap: Record<string, { total: number; assigned: number; totalRate: number }> = {};
    myContractors.forEach((c) => {
      if (!tradeMap[c.trade]) tradeMap[c.trade] = { total: 0, assigned: 0, totalRate: 0 };
      tradeMap[c.trade].total++;
      tradeMap[c.trade].totalRate += c.rateAmount || c.dayRate || 0;
      if (!(c.availabilityType === "immediate" || c.isAvailable)) tradeMap[c.trade].assigned++;
    });
    return Object.entries(tradeMap).map(([trade, data]) => ({
      trade, ...data,
      avgRate: Math.round(data.totalRate / data.total),
      utilization: Math.round((data.assigned / data.total) * 100),
    }));
  }, [myContractors]);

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
          <p className="text-xs font-medium text-text-muted uppercase tracking-widest mb-1">Finance</p>
          <h1 className="text-2xl font-semibold text-text-primary tracking-tight">Earnings & Analytics</h1>
          <p className="text-sm text-text-secondary mt-1">Revenue, utilization, and booking performance</p>
        </div>
      </div>

      {/* Hero Revenue Card */}
      <div className="bg-primary rounded-2xl p-7 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-56 h-56 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <Wallet size={16} className="text-white/60" />
            <p className="text-white/60 text-xs font-medium uppercase tracking-widest">Total Projected Revenue</p>
          </div>
          <p className="text-4xl font-bold tracking-tight mt-2">{formatCurrency(stats.totalEarnings)}</p>
          <p className="text-white/50 text-sm mt-1">
            {stats.confirmedCount} confirmed booking{stats.confirmedCount !== 1 ? "s" : ""}
          </p>
          {stats.pendingEarnings > 0 && (
            <div className="mt-5 pt-5 border-t border-white/10 flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-xl">
                <Clock size={14} className="text-brand" />
                <span className="text-sm font-medium">{formatCurrency(stats.pendingEarnings)} pending</span>
              </div>
              <span className="text-white/40 text-sm">
                {stats.pendingCount} awaiting response
              </span>
            </div>
          )}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-bg-section rounded-2xl p-5 border border-border">
          <div className="w-10 h-10 bg-secondary rounded-xl flex items-center justify-center mb-3">
            <IndianRupee size={18} className="text-text-primary" />
          </div>
          <p className="text-2xl font-semibold text-text-primary">{formatCurrency(stats.avgBookingValue)}</p>
          <p className="text-sm text-text-secondary mt-0.5">Avg Booking Value</p>
          <p className="text-xs text-text-muted mt-0.5">per confirmed booking</p>
        </div>

        <div className="bg-bg-section rounded-2xl p-5 border border-border">
          <div className="w-10 h-10 bg-info rounded-xl flex items-center justify-center mb-3">
            <Users size={18} className="text-text-primary" />
          </div>
          <p className="text-2xl font-semibold text-text-primary">{stats.utilizationRate}%</p>
          <p className="text-sm text-text-secondary mt-0.5">Bench Utilization</p>
          <p className="text-xs text-text-muted mt-0.5">{stats.assignedCount} of {stats.totalContractors} deployed</p>
        </div>

        <div className="bg-bg-section rounded-2xl p-5 border border-border">
          <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center mb-3">
            <BarChart3 size={18} className="text-text-primary" />
          </div>
          <p className="text-2xl font-semibold text-text-primary">{myBookings.length}</p>
          <p className="text-sm text-text-secondary mt-0.5">Total Bookings</p>
          <p className="text-xs text-text-muted mt-0.5">across all statuses</p>
        </div>
      </div>

      {/* Two Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Utilization by Trade */}
        <Card>
          <div className="flex items-center gap-2 mb-6">
            <BarChart3 size={17} className="text-text-secondary" />
            <h3 className="text-base font-semibold text-text-primary">Utilization by Trade</h3>
          </div>
          {tradeStats.length > 0 ? (
            <div className="space-y-5">
              {tradeStats.map((ts) => (
                <div key={ts.trade}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-text-primary">{ts.trade}</span>
                      <span className="text-xs text-text-muted px-2 py-0.5 bg-bg-section rounded-md border border-border">
                        {ts.assigned}/{ts.total}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-text-secondary">Avg {formatCurrency(ts.avgRate)}/d</span>
                      <span className="text-sm font-semibold text-text-primary w-10 text-right">
                        {ts.utilization}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2 bg-bg-section rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-700"
                      style={{ width: `${Math.max(3, ts.utilization)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <BarChart3 size={28} className="text-text-muted mb-3" />
              <p className="text-sm text-text-secondary">Add resources to see utilization data</p>
            </div>
          )}
        </Card>

        {/* Recent Bookings */}
        <Card>
          <div className="flex items-center gap-2 mb-6">
            <Briefcase size={17} className="text-text-secondary" />
            <h3 className="text-base font-semibold text-text-primary">Recent Bookings</h3>
          </div>
          {myBookings.length > 0 ? (
            <div className="space-y-2.5">
              {myBookings.slice(0, 6).map((booking) => {
                const estimatedValue = stats.getEstimatedEarnings(booking);
                return (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between p-3.5 bg-bg-main rounded-xl border border-border hover:bg-bg-section transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 bg-bg-section rounded-xl flex items-center justify-center shrink-0 border border-border">
                        <Briefcase size={15} className="text-text-secondary" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-text-primary truncate">{booking.jobTitle}</p>
                        <p className="text-xs text-text-secondary truncate">
                          {booking.contractorName}
                          {booking.clientCompany && ` · ${booking.clientCompany}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right ml-4 shrink-0">
                      <p className="text-sm font-semibold text-text-primary">{formatCurrency(estimatedValue)}</p>
                      <Badge variant={booking.status as any}>{booking.status}</Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Briefcase size={28} className="text-text-muted mb-3" />
              <p className="text-sm text-text-secondary">Revenue will appear here when bookings are created</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
