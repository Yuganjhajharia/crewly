"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc/client";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  DollarSign, TrendingUp, Calendar, BarChart3, Briefcase,
  Loader2, ArrowUpRight, ArrowDownRight, IndianRupee,
  Users, Percent, Clock, Wallet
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
      const rateType = contractor.rateType || 'daily';
      let dailyRate = rate;
      if (rateType === 'hourly') dailyRate = rate * 8;
      else if (rateType === 'monthly') dailyRate = Math.round(rate / 22);
      const start = new Date(booking.startDate);
      const end = new Date(booking.endDate);
      const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
      const workDays = Math.round(days * (5 / 7));
      return dailyRate * Math.max(1, workDays);
    };

    const totalEarnings = confirmedBookings.reduce((sum, b) => sum + getEstimatedEarnings(b), 0);
    const pendingEarnings = pendingBookings.reduce((sum, b) => sum + getEstimatedEarnings(b), 0);
    const avgBookingValue = confirmedBookings.length > 0 ? Math.round(totalEarnings / confirmedBookings.length) : 0;
    const totalContractors = myContractors.length;
    const assignedCount = myContractors.filter((c) => !(c.availabilityType === 'immediate' || c.isAvailable)).length;
    const utilizationRate = totalContractors > 0 ? Math.round((assignedCount / totalContractors) * 100) : 0;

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
      tradeMap[c.trade].totalRate += (c.rateAmount || c.dayRate || 0);
      if (!(c.availabilityType === 'immediate' || c.isAvailable)) tradeMap[c.trade].assigned++;
    });
    return Object.entries(tradeMap).map(([trade, data]) => ({
      trade, ...data,
      avgRate: Math.round(data.totalRate / data.total),
      utilization: Math.round((data.assigned / data.total) * 100),
    }));
  }, [myContractors]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-primary/20 rounded-full"></div>
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
        </div>
        <p className="text-text-secondary font-medium mt-4 animate-pulse">Crunching the numbers...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-3 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest">
          <Wallet size={14} /> Finance
        </div>
        <h1 className="text-3xl font-bold text-text-primary tracking-tight">Earnings & Analytics</h1>
        <p className="text-text-secondary mt-1 text-lg">
          Track revenue, utilization rates, and booking performance.
        </p>
      </div>

      {/* Hero Revenue Card */}
      <Card className="relative overflow-hidden p-8 bg-gradient-to-br from-text-primary to-gray-800 text-white border-0 shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/5 rounded-full blur-2xl -ml-10 -mb-10" />
        <div className="relative z-10">
          <p className="text-white/60 text-sm font-bold uppercase tracking-widest mb-2">Total Projected Revenue</p>
          <p className="text-5xl font-black tracking-tight mb-1">{formatCurrency(stats.totalEarnings)}</p>
          <p className="text-white/50 text-sm">{stats.confirmedCount} confirmed booking{stats.confirmedCount !== 1 ? 's' : ''}</p>

          {stats.pendingEarnings > 0 && (
            <div className="mt-6 pt-6 border-t border-white/10 flex items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-xl backdrop-blur-sm">
                <Clock size={16} className="text-amber-300" />
                <span className="text-sm font-bold">{formatCurrency(stats.pendingEarnings)} pending</span>
              </div>
              <span className="text-white/40 text-sm">{stats.pendingCount} awaiting response</span>
            </div>
          )}
        </div>
      </Card>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="flex items-center gap-4 border border-emerald-200 bg-emerald-50/30 shadow-sm">
          <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center shrink-0">
            <IndianRupee size={24} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wider">Avg Booking Value</p>
            <p className="text-2xl font-black text-text-primary">{formatCurrency(stats.avgBookingValue)}</p>
            <p className="text-xs text-text-muted">per confirmed booking</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4 border border-blue-200 bg-blue-50/30 shadow-sm">
          <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center shrink-0">
            <Users size={24} className="text-blue-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wider">Bench Utilization</p>
            <p className="text-2xl font-black text-text-primary">{stats.utilizationRate}%</p>
            <p className="text-xs text-text-muted">{stats.assignedCount} of {stats.totalContractors} deployed</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4 border border-purple-200 bg-purple-50/30 shadow-sm">
          <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center shrink-0">
            <BarChart3 size={24} className="text-purple-600" />
          </div>
          <div>
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wider">Total Bookings</p>
            <p className="text-2xl font-black text-text-primary">{myBookings.length}</p>
            <p className="text-xs text-text-muted">across all statuses</p>
          </div>
        </Card>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Utilization by Trade */}
        <Card className="shadow-sm">
          <h3 className="text-lg font-bold text-text-primary mb-6 flex items-center gap-2">
            <BarChart3 size={20} className="text-primary" /> Utilization by Trade
          </h3>
          {tradeStats.length > 0 ? (
            <div className="space-y-5">
              {tradeStats.map((ts) => (
                <div key={ts.trade}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-text-primary">{ts.trade}</span>
                      <span className="text-xs text-text-muted px-2 py-0.5 bg-bg-section rounded-md border border-border/50">
                        {ts.assigned}/{ts.total}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-medium text-text-secondary">
                        Avg {formatCurrency(ts.avgRate)}/d
                      </span>
                      <span className={`text-sm font-black w-12 text-right ${ts.utilization > 75 ? 'text-emerald-600' : ts.utilization > 40 ? 'text-amber-600' : 'text-red-500'
                        }`}>
                        {ts.utilization}%
                      </span>
                    </div>
                  </div>
                  <div className="h-3 bg-bg-main rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-1000 ease-out"
                      style={{
                        width: `${Math.max(3, ts.utilization)}%`,
                        background: ts.utilization > 75
                          ? "linear-gradient(90deg, #10b981, #059669)"
                          : ts.utilization > 40
                            ? "linear-gradient(90deg, #f59e0b, #d97706)"
                            : "linear-gradient(90deg, #ef4444, #dc2626)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <BarChart3 size={32} className="mx-auto text-text-muted mb-3" />
              <p className="text-sm text-text-secondary">add resources to see utilization data</p>
            </div>
          )}
        </Card>

        {/* Recent Bookings */}
        <Card className="shadow-sm">
          <h3 className="text-lg font-bold text-text-primary mb-6 flex items-center gap-2">
            <Briefcase size={20} className="text-primary" /> Recent Bookings
          </h3>
          {myBookings.length > 0 ? (
            <div className="space-y-3">
              {myBookings.slice(0, 6).map((booking) => {
                const estimatedValue = stats.getEstimatedEarnings(booking);

                return (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between p-3.5 bg-bg-main/50 rounded-xl hover:bg-bg-main transition-colors border border-border/30 group"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shrink-0 shadow-sm border border-border/50">
                        <Briefcase size={16} className="text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-text-primary group-hover:text-primary transition-colors">
                          {booking.jobTitle}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {booking.contractorName}
                          {booking.clientCompany && ` · ${booking.clientCompany}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-sm font-black text-text-primary">
                        {formatCurrency(estimatedValue)}
                      </p>
                      <Badge
                        variant={booking.status as "pending" | "confirmed" | "declined" | "completed" | "cancelled"}
                      >
                        {booking.status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10">
              <DollarSign size={32} className="mx-auto text-text-muted mb-3" />
              <p className="text-sm text-text-secondary">
                No bookings yet. Revenue will appear here when bookings are created.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
