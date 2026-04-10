"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { trpc } from "@/lib/trpc/client";
import Link from "next/link";
import React, { useState } from 'react';
import {
  Users,
  UserCheck,
  Clock,
  TrendingUp,
  ArrowRight,
  Briefcase,
  Plus,
  FolderOpen,
  DollarSign,
  Search,
  Building2,
  HardHat,
  Loader2,
  Activity,
  ArrowUpRight,
  Target,
  Download
} from "lucide-react";
import { useAuth } from "@/store/AuthContext";

export default function DashboardPage() {
  const { user, activeRole } = useAuth();
  const { data: myBookings = [], isLoading: loadingBookings, isError, refetch } =
    trpc.bookings.getMine.useQuery();

  if (loadingBookings) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-primary mb-4" size={32} />
        <p className="text-text-secondary font-medium animate-pulse">Loading your dashboard...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6">
          <Activity size={32} />
        </div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">Connection Issues</h2>
        <p className="text-text-secondary max-w-md mb-8">
          We're having trouble connecting to the server. This could be due to a slow network or a temporary database timeout.
        </p>
        <Button 
          onClick={() => refetch()} 
          className="gap-2 px-8 h-12 rounded-full shadow-lg hover:shadow-xl transition-all"
        >
          <TrendingUp size={18} className="rotate-90" />
          Retry Connection
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      {activeRole === "client" ? (
        <ClientDashboard bookings={myBookings} user={user} />
      ) : (
        <VendorDashboard bookings={myBookings} user={user} />
      )}
    </div>
  );
}

// ----------------------------------------------------------------------
// VENDOR DASHBOARD (Upgraded Premium View)
// ----------------------------------------------------------------------
function VendorDashboard({ bookings, user }: { bookings: any[], user: any }) {
  const { data: myContractors = [], isLoading: loadingContractors } =
    trpc.contractors.getMine.useQuery();

  const availableCount = myContractors.filter((c) => c.availabilityType === 'immediate' || c.isAvailable).length;
  const assignedCount = myContractors.filter((c) => !(c.availabilityType === 'immediate' || c.isAvailable)).length;
  const totalContractors = myContractors.length;
  const utilizationRate =
    totalContractors > 0 ? Math.round((assignedCount / totalContractors) * 100) : 0;

    const vendorBookings = bookings.filter(b => myContractors.some(c => c.id === b.contractorId));
    const pendingBookings = vendorBookings.filter((b) => b.status === "pending");    const activeBookings = vendorBookings.filter((b) => b.status === "confirmed");  const monthlyRevenue = activeBookings.reduce((total, b) => {
    const contractor = myContractors.find(c => c.id === b.contractorId);
    const rate = contractor?.rateAmount || contractor?.dayRate || 0;
    const rateType = contractor?.rateType || 'daily';
    // Normalize to daily rate, then multiply by ~20 working days
    let dailyRate = rate;
    if (rateType === 'hourly') dailyRate = rate * 8;
    else if (rateType === 'monthly') dailyRate = Math.round(rate / 22);
    return total + (dailyRate * 20);
  }, 0);

  const kpis = [
    {
      label: "Total Bench",
      value: totalContractors.toString(),
      icon: Users,
      trend: "+2 this month",
      trendUp: true,
      color: "bg-blue-500/10 text-blue-600",
      borderColor: "border-blue-500/20",
    },
    {
      label: "Available Now",
      value: availableCount.toString(),
      icon: UserCheck,
      trend: `${availableCount} ready to deploy`,
      trendUp: true,
      color: "bg-emerald-500/10 text-emerald-600",
      borderColor: "border-emerald-500/20",
    },
    {
      label: "Utilization Rate",
      value: `${utilizationRate}%`,
      icon: Activity,
      trend: "Target: 85%",
      trendUp: utilizationRate >= 85,
      color: "bg-purple-500/10 text-purple-600",
      borderColor: "border-purple-500/20",
    },
    {
      label: "Pending Requests",
      value: pendingBookings.length.toString(),
      icon: Clock,
      trend: pendingBookings.length > 0 ? "Requires action" : "All caught up",
      trendUp: pendingBookings.length === 0,
      color: pendingBookings.length > 0 ? "bg-amber-500/10 text-amber-600" : "bg-slate-500/10 text-slate-600",
      borderColor: pendingBookings.length > 0 ? "border-amber-500/20" : "border-slate-500/20",
    },
  ];

  if (loadingContractors) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-text-secondary">Loading your bench data...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-3 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest">
            <Target size={14} /> Vendor Portal
          </div>
          <h1 className="text-3xl font-bold text-text-primary tracking-tight">
            Welcome back, {user?.companyName || user?.firstName}
          </h1>
          <p className="text-text-secondary mt-1 text-lg">
            Here is what's happening with your resource bench today.
          </p>
        </div>

        <Link href="/dashboard/add-contractor">
          <Button className="gap-2 h-11 px-6 rounded-xl shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 group">
            <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
            Add Resource
          </Button>
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, i) => (
          <Card
            key={kpi.label}
            className={`p-6 border relative overflow-hidden group hover:-translate-y-1 hover:shadow-xl transition-all duration-300 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] ${kpi.borderColor}`}
          >
            {/* Background Glow */}
            <div className={`absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 rounded-full opacity-10 blur-3xl transition-opacity duration-500 group-hover:opacity-30 ${kpi.color.split(' ')[0]}`} />

            <div className="relative z-10">
              <div className="flex items-start justify-between mb-6">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${kpi.color}`}>
                  <kpi.icon size={24} />
                </div>
                {kpi.label === "Utilization Rate" && utilizationRate > 0 && (
                  <div className="flex h-10 w-20 items-end gap-1.5 opacity-60">
                    {[40, 60, 45, 80, utilizationRate].map((h, index) => (
                      <div key={index} className="w-full bg-purple-500 rounded-t-sm transition-all duration-500 group-hover:bg-purple-600" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                )}
              </div>

              <p className="text-[10px] font-black text-text-muted mb-1 uppercase tracking-widest">{kpi.label}</p>
              <div className="flex items-end gap-3">
                <h4 className="text-3xl font-black text-text-primary tracking-tighter">{kpi.value}</h4>
              </div>

              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border/40">
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${kpi.trendUp ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-600'}`}>
                  {kpi.trend}
                </span>
                {kpi.trendUp && kpi.label !== "Pending Requests" && <TrendingUp size={12} className="text-emerald-500" />}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

        {/* Left Column - Priority Items */}
        <div className="xl:col-span-2 space-y-8">

          {/* Recent Requests Section */}
          <Card className="overflow-hidden border-border/50 shadow-sm">
            <div className="p-6 border-b border-border/50 flex items-center justify-between bg-bg-main/30">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-callout/10 rounded-lg text-callout">
                  <Clock size={20} />
                </div>
                <h3 className="text-xl font-bold text-text-primary">Incoming Requests</h3>
              </div>
              {bookings.length > 0 && (
                <Link href="/dashboard/requests">
                  <Button variant="ghost" size="sm" className="gap-2 text-sm hover:bg-bg-section">
                    Manage All <ArrowRight size={16} />
                  </Button>
                </Link>
              )}
            </div>

            <div className="p-0">
              {vendorBookings.length > 0 ? (
                <div className="divide-y divide-border/50">
                  {vendorBookings.filter(b => b.status === "pending" || b.extensionStatus === "pending").slice(0, 3).map((booking) => (
                    <BookingRow key={booking.id} booking={booking} highlight={true} />
                  ))}
                  {vendorBookings.filter(b => b.status !== "pending" && b.extensionStatus !== "pending").slice(0, 5 - vendorBookings.filter(b => b.status === "pending" || b.extensionStatus === "pending").slice(0, 3).length).map((booking) => (
                    <BookingRow key={booking.id} booking={booking} highlight={false} />
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center">
                  <div className="w-20 h-20 bg-bg-section rounded-full flex items-center justify-center mx-auto mb-4 border border-border">
                    <FolderOpen size={32} className="text-text-muted" />
                  </div>
                  <h4 className="text-lg font-semibold text-text-primary mb-2">No Requests Yet</h4>
                  <p className="text-text-secondary max-w-sm mx-auto mb-6">
                    When clients request your contractors, they will appear here for you to accept or decline.
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Master Financial Rollup (Projected Revenue Widget) */}
          <Card className="p-8 relative overflow-hidden bg-white/40 border border-white/50 backdrop-blur-md shadow-lg group">
            <div className="absolute inset-0 hidden" />

            {/* Abstract Background Shapes */}
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/20 rounded-full blur-3xl -mr-32 -mt-32 transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute bottom-0 left-0 w-64 h-64 hidden rounded-full blur-2xl -ml-20 -mb-20" />

            <div className="relative z-10">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-8">
                <div className="w-full md:w-auto">
                  <div className="flex items-center gap-2 mb-3 text-text-secondary">
                    <div className="p-1.5 bg-primary/5 rounded-md backdrop-blur-sm">
                      <TrendingUp size={16} className="text-primary" />
                    </div>
                    <span className="font-bold uppercase tracking-widest text-[11px]">Master Financial Rollup: Projected Monthly Revenue</span>
                  </div>
                  <div className="text-5xl font-black text-text-primary tracking-tighter mb-2">
                    {formatCurrency(monthlyRevenue)}
                  </div>
                  <p className="text-sm text-text-secondary font-medium">
                    Based on <span className="text-text-primary font-bold">{activeBookings.length} active engagements</span> across your bench.
                  </p>
                </div>
                <div className="shrink-0 flex flex-col sm:flex-row items-center gap-3 w-full self-start md:self-auto mt-6 md:mt-0">
                  <Button
                    className="w-full sm:w-auto px-6 h-11 rounded-full gap-2 bg-white text-black hover:bg-neutral-200 font-bold shadow-xl transition-all hover:scale-105"
                    onClick={() => {
                      const headers = ["Project ID,Client ID,Resource Name,Status,Start Date,End Date,Daily Rate,Total Days,Estimated Value"];
                      const rows = activeBookings.map(b => {
                        const contractor = myContractors.find(c => c.id === b.contractorId);
                        const rate = contractor?.rateAmount || contractor?.dayRate || 0;

                        const start = new Date(b.startDate);
                        const end = new Date(b.endDate);
                        const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
                        const estValue = rate * days;

                        return `"${b.id}","${b.clientId}","${contractor?.name || 'Unknown'}","${b.status}","${start.toLocaleDateString()}","${end.toLocaleDateString()}","${rate}","${days}","${estValue}"`;
                      });
                      const csvContent = headers.concat(rows).join('\n');
                      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                      const link = document.createElement("a");
                      if (link.download !== undefined) {
                        const url = URL.createObjectURL(blob);
                        link.setAttribute("href", url);
                        link.setAttribute("download", `revenue_report_${new Date().toISOString().split('T')[0]}.csv`);
                        link.style.visibility = 'hidden';
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }
                    }}
                  >
                    <Download size={16} />
                    Download Report
                  </Button>
                  <Link href="/dashboard/projects" className="w-full sm:w-auto">
                    <Button variant="secondary" className="w-full sm:w-auto px-6 h-11 rounded-full gap-2 bg-primary/5 border-white/20 text-text-primary hover:bg-white/20 font-bold backdrop-blur-md transition-all hover:scale-105">
                      View Projects <ArrowRight size={16} />
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Detailed Bar Chart Breakdown */}
              <div className="bg-white/50 border border-white/60 rounded-2xl p-6 backdrop-blur-sm shadow-sm ring-1 ring-black/5">
                <h4 className="text-text-primary font-bold mb-6 text-sm uppercase tracking-wide flex items-center gap-2">
                  <Activity size={16} className="text-primary" /> Revenue Breakdown by Week (Est.)
                </h4>
                <div className="flex items-end justify-between gap-4 h-40">
                  {[
                    { label: "Week 1", value: monthlyRevenue * 0.22, max: monthlyRevenue * 0.3 || 1000 },
                    { label: "Week 2", value: monthlyRevenue * 0.25, max: monthlyRevenue * 0.3 || 1000 },
                    { label: "Week 3", value: monthlyRevenue * 0.28, max: monthlyRevenue * 0.3 || 1000 },
                    { label: "Week 4", value: monthlyRevenue * 0.25, max: monthlyRevenue * 0.3 || 1000 },
                  ].map((col, i) => (
                    <div key={i} className="flex flex-col items-center gap-3 flex-1 group/bar h-full justify-end">
                      <div className="w-full max-w-[60px] bg-slate-100/80 rounded-t-lg relative flex items-end justify-center h-full group-hover/bar:bg-slate-200/80 transition-colors border border-b-0 border-black/5">
                        <div 
                          className="w-full bg-gradient-to-t from-primary to-primary/80 rounded-t-lg transition-all duration-700 ease-out group-hover/bar:brightness-110 shadow-[0_0_15px_rgba(var(--primary),0.2)] border-t border-x border-primary"
                          style={{ height: monthlyRevenue > 0 ? `${(col.value / col.max) * 100}%` : '5%' }} 
                        />
                        <div className="absolute -top-10 bg-text-primary text-white text-xs py-1.5 px-3 rounded-md opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-20 font-bold shadow-xl border border-white/10 pointer-events-none">
                          {formatCurrency(col.value)}
                        </div>
                      </div>
                      <span className="text-text-secondary text-xs font-bold uppercase tracking-wider">{col.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>

        </div>

        {/* Right Column - Bench Overview & Actions */}
        <div className="space-y-8">

          {/* Actions Widget */}
          <Card className="p-6 border-border/50 bg-bg-section/30 shadow-sm">
            <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
              <Activity size={18} className="text-primary" />
              Quick Actions
            </h3>
            <div className="space-y-3">
              <Link href="/dashboard/add-contractor" className="block">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-border/50 hover:border-primary/50 hover:shadow-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary group-hover:bg-primary group-hover:text-text-primary transition-colors">
                      <Plus size={18} />
                    </div>
                    <span className="font-semibold text-sm text-text-primary">Add New Resource</span>
                  </div>
                  <ArrowUpRight size={18} className="text-text-muted group-hover:text-primary transition-colors" />
                </div>
              </Link>

              <Link href="/dashboard/requests" className="block">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-border/50 hover:border-callout/50 hover:shadow-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-callout/10 rounded-lg text-callout group-hover:bg-callout group-hover:text-text-primary transition-colors">
                      <Clock size={18} />
                    </div>
                    <span className="font-semibold text-sm text-text-primary">Review Pending Requests</span>
                  </div>
                  {pendingBookings.length > 0 && (
                    <Badge className="bg-callout text-text-primary hover:bg-callout/90">{pendingBookings.length}</Badge>
                  )}
                </div>
              </Link>

              <Link href="/dashboard/settings" className="block">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-border/50 hover:border-text-secondary/50 hover:shadow-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-bg-section rounded-lg text-text-secondary group-hover:bg-text-secondary group-hover:text-text-primary transition-colors">
                      <Building2 size={18} />
                    </div>
                    <span className="font-semibold text-sm text-text-primary">Update Company Profile</span>
                  </div>
                </div>
              </Link>
            </div>
          </Card>

          {/* Bench Snapshot */}
          <Card className="flex flex-col h-[calc(100%-350px)] min-h-[400px] border-border/50 shadow-sm">
            <div className="p-5 border-b border-border/50 flex items-center justify-between">
              <h3 className="text-lg font-bold text-text-primary">Bench Snapshot</h3>
              <Link href="/dashboard/bench">
                <Button variant="ghost" size="sm" className="h-8 text-xs font-semibold px-3">
                  View Full Bench
                </Button>
              </Link>
            </div>

            <div className="p-5 flex-1 overflow-y-auto custom-scrollbar">
              {myContractors.length > 0 ? (
                <div className="space-y-3">
                  {myContractors.slice(0, 6).map((c) => (
                    <Link key={c.id} href={`/dashboard/contractors/${c.id}`} className="block">
                      <div className="flex items-center justify-between p-3 rounded-xl hover:bg-bg-main/50 border border-transparent hover:border-border/50 transition-all group cursor-pointer">
                        <div className="flex items-center gap-4">
                          <div className="w-11 h-11 bg-white border border-border rounded-full flex items-center justify-center relative shadow-sm group-hover:border-primary/30 transition-colors">
                            <span className="text-sm font-black text-text-primary group-hover:text-primary transition-colors">
                              {c.name.split(" ").map((n: string) => n[0]).join("").substring(0, 2)}
                            </span>
                            <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 border-2 border-white rounded-full ${(c.availabilityType === 'immediate' || c.isAvailable) ? 'bg-success' : 'bg-warning'}`}></span>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-text-primary group-hover:text-primary transition-colors">{c.name}</p>
                            <p className="text-[11px] font-bold text-text-muted tracking-wide mt-0.5 uppercase">{c.trade}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-text-primary">{formatCurrency(c.rateAmount || c.dayRate || 0)}<span className="text-text-muted text-[10px] ml-0.5 uppercase">/{(c.rateType || 'daily').slice(0, 1)}</span></p>
                        </div>
                      </div>
                    </Link>
                  ))}

                  {myContractors.length > 6 && (
                    <div className="pt-4 border-t border-border/50 text-center">
                      <p className="text-xs font-medium text-text-secondary">
                        + {myContractors.length - 6} more contractors on your bench
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-bg-section rounded-full flex items-center justify-center mb-4">
                    <Users size={24} className="text-text-muted" />
                  </div>
                  <p className="text-sm font-semibold text-text-primary mb-1">Your bench is empty</p>
                  <p className="text-xs text-text-secondary mb-4 max-w-[200px]">Add professionals to start receiving booking requests.</p>
                  <Link href="/dashboard/add-contractor">
                    <Button size="sm" className="h-9 px-4 rounded-lg">Add Resource</Button>
                  </Link>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------
// CLIENT DASHBOARD (Preserved)
// ----------------------------------------------------------------------
// ----------------------------------------------------------------------
// CLIENT DASHBOARD (Premium View)
// ----------------------------------------------------------------------
function ClientDashboard({ bookings, user }: { bookings: any[], user?: any }) {
  const clientBookings = bookings.filter(b => b.clientId === user?.id);
  const allConfirmed = clientBookings.filter((b) => b.status === "confirmed");

  const activeBookings = allConfirmed.filter((b) => {
    const start = new Date(b.startDate);
    start.setHours(0, 0, 0, 0);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now >= start;
  });

  const upcomingBookings = allConfirmed.filter((b) => {
    const start = new Date(b.startDate);
    start.setHours(0, 0, 0, 0);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now < start;
  });

  const completedBookings = clientBookings.filter((b) => b.status === "completed");
  const pendingBookings = clientBookings.filter((b) => b.status === "pending");

  const handleExportCSV = () => {
    if (!clientBookings.length) return;

    const headers = ["Booking Request ID", "Project Name", "Contractor Name", "Start Date", "End Date", "Status", "Negotiated Rate"];
    const rows = clientBookings.map(b => [
      `"${b.id}"`,
      `"${b.jobTitle || ''}"`,
      `"${b.contractorName || ''}"`,
      `"${b.startDate ? new Date(b.startDate).toISOString().split('T')[0] : ''}"`,
      `"${b.endDate ? new Date(b.endDate).toISOString().split('T')[0] : ''}"`,
      `"${b.status}"`,
      b.negotiatedRate || 0
    ].join(','));

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `client_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Mock estimated spend based on active bookings (using $450/day x 20 days as an arbitrary premium mockup value)
  const estimatedSpend = activeBookings.length * 450 * 20;

  const kpis = [
    {
        label: "Active & Upcoming Projects",
        value: allConfirmed.length.toString(),
        icon: Briefcase,
        trend: activeBookings.length > 0 ? `${activeBookings.length} active now` : "Starting soon",
        trendUp: allConfirmed.length > 0,
        color: "bg-emerald-500/10 text-emerald-600",
        borderColor: "border-emerald-500/20",
      },
      {
        label: "Pending Requests",
        value: pendingBookings.length.toString(),
        icon: Clock,
        trend: pendingBookings.length > 0 ? "Awaiting vendor response" : "All requests fulfilled",
        trendUp: pendingBookings.length === 0,
        color: pendingBookings.length > 0 ? "bg-amber-500/10 text-amber-600" : "bg-slate-500/10 text-slate-600",
        borderColor: pendingBookings.length > 0 ? "border-amber-500/20" : "border-slate-500/20",
      },
      {
        label: "Resources Hired",
        value: new Set(allConfirmed.map(b => b.contractorId)).size.toString(),
        icon: Users,
        trend: "Unique professionals",
        trendUp: true,
        color: "bg-blue-500/10 text-blue-600",
        borderColor: "border-blue-500/20",
      },
      {
        label: "Project Completion",
        value: completedBookings.length > 0 ? `${Math.round((completedBookings.length / (allConfirmed.length + completedBookings.length)) * 100)}%` : "0%",        icon: Target,
        trend: "Historical success rate",      trendUp: true,
      color: "bg-purple-500/10 text-purple-600",
      borderColor: "border-purple-500/20",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-3 rounded-full bg-blue-500/10 text-blue-600 text-xs font-bold uppercase tracking-widest">
            <Briefcase size={14} /> Client Portal
          </div>
          <h1 className="text-3xl font-bold text-text-primary tracking-tight">
            Welcome back, {user?.companyName || user?.firstName}
          </h1>
          <p className="text-text-secondary mt-1 text-lg">
            Manage your hiring requests and track active workforce projects.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            className="gap-2 shadow-sm font-semibold h-11 hidden sm:flex"
            onClick={handleExportCSV}
          >
            <Download size={18} /> Export CSV
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, i) => (
          <Card
            key={kpi.label}
            className={`p-6 border relative overflow-hidden group hover:-translate-y-1 hover:shadow-xl transition-all duration-300 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] ${kpi.borderColor}`}
          >
            {/* Background Glow */}
            <div className={`absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 rounded-full opacity-10 blur-3xl transition-opacity duration-500 group-hover:opacity-30 ${kpi.color.split(' ')[0]}`} />

            <div className="relative z-10">
              <div className="flex items-start justify-between mb-6">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${kpi.color}`}>
                  <kpi.icon size={24} />
                </div>
              </div>

              <p className="text-[10px] font-black text-text-muted mb-1 uppercase tracking-widest">{kpi.label}</p>
              <div className="flex items-end gap-3">
                <h4 className="text-3xl font-black text-text-primary tracking-tighter">{kpi.value}</h4>
              </div>

              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border/40">
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${kpi.trendUp ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-600'}`}>
                  {kpi.trend}
                </span>
                {kpi.trendUp && kpi.label !== "Pending Requests" && <TrendingUp size={12} className="text-emerald-500" />}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

        {/* Left Column - Priority Items */}
        <div className="xl:col-span-2 space-y-8">

          {/* Master Financial Rollup (Estimated Spend Widget) */}
          <Card className="p-8 relative overflow-hidden bg-white/40 border border-white/50 backdrop-blur-md shadow-lg group">
            <div className="absolute inset-0 hidden" />

            {/* Abstract Background Shapes */}
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/20 rounded-full blur-3xl -mr-32 -mt-32 transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute bottom-0 left-0 w-64 h-64 hidden rounded-full blur-2xl -ml-20 -mb-20" />

            <div className="relative z-10">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-8">
                <div className="w-full md:w-auto">
                  <div className="flex items-center gap-2 mb-3 text-text-secondary">
                    <div className="p-1.5 bg-primary/5 rounded-md backdrop-blur-sm">
                      <DollarSign size={16} className="text-primary" />
                    </div>
                    <span className="font-bold uppercase tracking-widest text-[11px]">Master Financial Rollup: Estimated Monthly Expenses</span>
                  </div>
                  <div className="text-5xl font-black text-text-primary tracking-tighter mb-2">
                    {formatCurrency(estimatedSpend)}
                  </div>
                  <p className="text-sm text-text-secondary font-medium">
                    Based on <span className="text-text-primary font-bold">{activeBookings.length} active assignments</span> across platform vendors.
                  </p>
                </div>
                <div className="shrink-0 flex flex-col sm:flex-row gap-4 w-full md:w-auto md:max-w-xs self-start md:self-auto mt-6 md:mt-0">
                  <Link href="/dashboard/projects" className="flex-1 w-full">
                    <Button className="w-full h-12 gap-2 bg-primary text-white hover:bg-primary/90 font-bold shadow-md transition-transform hover:-translate-y-0.5 px-8 rounded-full">
                      View Active Projects
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Detailed Bar Chart Breakdown for Expenses */}
              <div className="bg-white/50 border border-white/60 rounded-2xl p-6 backdrop-blur-sm shadow-sm ring-1 ring-black/5">
                <h4 className="text-text-primary font-bold mb-6 text-sm uppercase tracking-wide flex items-center gap-2">
                  <Activity size={16} className="text-primary" /> Projected Expenses by Category (Est.)
                </h4>
                <div className="flex items-end justify-between gap-4 h-40">
                  {[
                    { label: "Engineering", value: estimatedSpend * 0.45, max: estimatedSpend * 0.5 || 1000, color: "from-primary to-primary/80", shadow: "shadow-[0_0_15px_rgba(var(--primary),0.2)]" },
                    { label: "Design", value: estimatedSpend * 0.25, max: estimatedSpend * 0.5 || 1000, color: "from-primary/90 to-primary/70", shadow: "shadow-[0_0_15px_rgba(var(--primary),0.2)]" },
                    { label: "Product", value: estimatedSpend * 0.20, max: estimatedSpend * 0.5 || 1000, color: "from-primary/80 to-primary/60", shadow: "shadow-[0_0_15px_rgba(var(--primary),0.2)]" },
                    { label: "Other", value: estimatedSpend * 0.10, max: estimatedSpend * 0.5 || 1000, color: "from-primary/70 to-primary/50", shadow: "shadow-[0_0_15px_rgba(var(--primary),0.2)]" },
                  ].map((col, i) => (
                    <div key={i} className="flex flex-col items-center gap-3 flex-1 group/bar h-full justify-end">
                      <div className="w-full max-w-[60px] bg-slate-100/80 rounded-t-lg relative flex items-end justify-center h-full group-hover/bar:bg-slate-200/80 transition-colors border border-b-0 border-black/5">
                        <div 
                          className={`w-full bg-gradient-to-t ${col.color} rounded-t-lg transition-all duration-700 ease-out group-hover/bar:brightness-110 ${col.shadow} border-t border-x border-primary/20`} 
                          style={{ height: estimatedSpend > 0 ? `${(col.value / col.max) * 100}%` : '5%' }} 
                        />
                        <div className="absolute -top-10 bg-text-primary text-white text-xs py-1.5 px-3 rounded-md opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-20 font-bold shadow-xl border border-white/10 pointer-events-none">
                          {formatCurrency(col.value)}
                        </div>
                      </div>
                      <span className="text-text-secondary text-xs font-bold uppercase tracking-wider text-center">{col.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Recent Requests Section */}
          <Card className="overflow-hidden border-border/50 shadow-sm">
            <div className="p-6 border-b border-border/50 flex items-center justify-between bg-bg-main/30">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-600">
                  <Clock size={20} />
                </div>
                <h3 className="text-xl font-bold text-text-primary">My Recent Requests</h3>
              </div>
              {bookings.length > 0 && (
                <Link href="/dashboard/my-requests">
                  <Button variant="ghost" size="sm" className="gap-2 text-sm hover:bg-bg-section">
                    View All <ArrowRight size={16} />
                  </Button>
                </Link>
              )}
            </div>

            <div className="p-0">
              {clientBookings.length > 0 ? (
                  <div className="divide-y divide-border/50">
                    {clientBookings.slice(0, 5).map((booking) => (
                    <BookingRow key={booking.id} booking={booking} highlight={booking.status === "pending" || booking.extensionStatus === "pending"} />
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center">
                  <div className="w-20 h-20 bg-bg-section rounded-full flex items-center justify-center mx-auto mb-4 border border-border">
                    <Search size={32} className="text-text-muted" />
                  </div>
                  <h4 className="text-lg font-semibold text-text-primary mb-2">No Requests Created</h4>
                  <p className="text-text-secondary max-w-sm mx-auto mb-6">
                    Start hiring by browsing our vetted network of specialized contractors.
                  </p>
                  <Link href="/dashboard/browse">
                    <Button className="h-10 px-6 shadow-sm hover:-translate-y-0.5 transition-all">
                      Find resources
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Column - Quick Actions */}
        <div className="space-y-8">

          {/* Actions Widget */}
          <Card className="p-6 border-border/50 bg-bg-section/30 shadow-sm">
            <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
              <Activity size={18} className="text-primary" />
              Quick Actions
            </h3>
            <div className="space-y-3">
              <Link href="/dashboard/browse" className="block">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-border/50 hover:border-primary/50 hover:shadow-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary group-hover:bg-primary group-hover:text-text-primary transition-colors">
                      <Search size={18} />
                    </div>
                    <span className="font-semibold text-sm text-text-primary">Search Marketplace</span>
                  </div>
                  <ArrowUpRight size={18} className="text-text-muted group-hover:text-primary transition-colors" />
                </div>
              </Link>

              <Link href="/dashboard/my-requests" className="block">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-border/50 hover:border-blue-500/50 hover:shadow-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg text-blue-600 group-hover:bg-blue-600 group-hover:text-text-primary transition-colors">
                      <Clock size={18} />
                    </div>
                    <span className="font-semibold text-sm text-text-primary">Track Request Status</span>
                  </div>
                  {pendingBookings.length > 0 && (
                    <Badge className="bg-blue-600 text-text-primary hover:bg-blue-700">{pendingBookings.length}</Badge>
                  )}
                </div>
              </Link>

              <Link href="/dashboard/settings" className="block">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-border/50 hover:border-text-secondary/50 hover:shadow-sm transition-all group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-bg-section rounded-lg text-text-secondary group-hover:bg-text-secondary group-hover:text-text-primary transition-colors">
                      <Building2 size={18} />
                    </div>
                    <span className="font-semibold text-sm text-text-primary">Update Company Profile</span>
                  </div>
                </div>
              </Link>
            </div>
          </Card>

          {/* Promo Widget Removed for cleaner UI */}

        </div>
      </div >
    </div >
  );
}

// ----------------------------------------------------------------------
// SHARED COMPONENTS
// ----------------------------------------------------------------------
function EmptyState({ icon: Icon, text }: { icon: any; text: string }) {
  return (
    <div className="text-center py-12">
      <Icon size={32} className="mx-auto text-text-muted mb-3" />
      <p className="text-sm text-text-secondary">{text}</p>
    </div>
  );
}

function BookingRow({ booking, highlight = false }: { booking: any, highlight?: boolean }) {
  const { activeRole } = useAuth();
  const isExtensionPending = booking.extensionStatus === 'pending';
  
  return (
    <div className={`relative flex items-center justify-between p-5 transition-all duration-300 group ${highlight
      ? "bg-callout/5 border-transparent hover:bg-callout/10"
      : isExtensionPending 
        ? "bg-amber-500/5 hover:bg-amber-500/10 border-transparent"
        : "hover:bg-bg-section/70 border-transparent"
      }`}>
      
      {/* Subtle border indicators */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 transition-colors ${
        highlight ? "bg-callout" : isExtensionPending ? "bg-amber-500" : "bg-transparent group-hover:bg-border"
      }`} />

      <div className="flex items-start gap-4 flex-1 z-10 pl-2">
        <div className={`p-3 rounded-2xl flex items-center justify-center shrink-0 shadow-sm border ${
          booking.status === 'pending' ? 'bg-callout/10 text-callout border-callout/20' :
          isExtensionPending ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' :
          booking.status === 'confirmed' ? 'bg-success/10 text-success border-success/20' :
          booking.status === 'completed' ? 'bg-primary/10 text-primary border-primary/20' :
          'bg-bg-main text-text-muted border-border/50'
        }`}>
          <Briefcase size={20} className={isExtensionPending ? "animate-pulse" : ""} />
        </div>

        <div>
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-base font-bold text-text-primary group-hover:text-primary transition-colors">{booking.jobTitle}</h4>
            <Badge variant={booking.status as any} className="text-[10px] px-2 py-0 border leading-tight uppercase font-bold tracking-wider">
              {booking.status}
            </Badge>
            {isExtensionPending && (
              <Badge className="bg-amber-500 text-white text-[10px] px-2 py-0 border-none leading-tight uppercase font-black tracking-tighter ring-2 ring-amber-500/20 shadow-sm animate-pulse">
                Extension Request
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-medium text-text-secondary">
            {booking.clientCompany && (
              <span className="flex items-center gap-1.5 px-2 py-1 bg-white rounded-md border border-border/50 text-text-primary shadow-sm">
                <Building2 size={12} className="text-primary" /> {booking.clientCompany}
              </span>
            )}
            <span className="flex items-center gap-1.5 px-2 py-1 bg-bg-main rounded-md border border-border/50">
              <CalendarIcon size={12} className="text-text-muted" />
              {formatDate(booking.startDate)} – {formatDate(booking.endDate)}
            </span>
            {isExtensionPending && booking.requestedEndDate && (
              <span className="flex items-center gap-1.5 px-2 py-1 bg-amber-50 text-amber-700 rounded-md border border-amber-200 shadow-sm font-bold animate-in fade-in slide-in-from-left-2">
                <ArrowRight size={12} /> Proposed: {formatDate(booking.requestedEndDate)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="text-right flex flex-col items-end gap-3 ml-4 h-full justify-between py-1 z-10 relative">
        <div className="flex flex-col items-end gap-2">
          {booking.status === 'pending' && highlight && (
            activeRole === 'vendor' ? (
              <div className="flex items-center gap-1.5 text-[10px] font-black text-callout uppercase tracking-widest bg-callout/10 px-2 py-1 rounded w-fit animate-pulse border border-callout/20">
                <span className="w-1.5 h-1.5 rounded-full bg-callout"></span>
                Action Required
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-[10px] font-black text-amber-500 uppercase tracking-widest bg-amber-500/10 px-2 py-1 rounded w-fit border border-amber-500/20">
                Awaiting Response
              </div>
            )
          )}
          
          <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
            Requested {formatDate(booking.createdAt)}
          </p>
        </div>

        {/* Extension Actions */}
        <ExtensionActions booking={booking} />
      </div>
    </div>
  );
}

function ExtensionActions({ booking }: { booking: any }) {
  const { user, activeRole } = useAuth();
  const utils = trpc.useUtils();
  const isClient = booking.clientId === user?.id && activeRole === 'client';
  const isVendor = booking.contractorVendorId === user?.id && activeRole === 'vendor';
  const [isExtending, setIsExtending] = useState(false);
  const [newEndDate, setNewEndDate] = useState("");
  const [notes, setNotes] = useState("");

  const requestExtension = trpc.bookings.requestExtension.useMutation({
    onSuccess: () => {
      utils.bookings.getMine.invalidate();
      setIsExtending(false);
    }
  });

  const handleExtension = trpc.bookings.handleExtension.useMutation({
    onSuccess: () => utils.bookings.getMine.invalidate(),
  });

  // 1. Client Action: Request Extension
  if (isClient && booking.status === 'confirmed' && booking.extensionStatus !== 'pending') {
    return (
      <>
        <Button 
          variant="secondary" 
          size="sm" 
          className="h-9 px-4 text-xs font-bold gap-2 border-primary/20 hover:border-primary text-primary hover:bg-primary/5 hover:shadow-md transition-all rounded-lg group"
          onClick={() => setIsExtending(true)}
        >
          <Clock size={14} className="group-hover:rotate-12 transition-transform" /> Extend Contract
        </Button>

        {isExtending && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
            <Card className="w-full max-w-md p-0 overflow-hidden relative shadow-2xl border-white/20 bg-white/90 dark:bg-black/80 backdrop-blur-3xl">
              {/* Premium Top Highlight */}
              <div className="h-1.5 w-full bg-gradient-to-r from-primary to-blue-500 absolute top-0 left-0"></div>
              
              <div className="p-7">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center border border-primary/20 shadow-inner">
                    <CalendarIcon size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-text-primary tracking-tight">Extend Contract</h3>
                    <p className="text-sm font-medium text-text-secondary mt-0.5">Propose more time for <span className="font-bold text-text-primary">{booking.contractorName}</span></p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-black text-text-muted uppercase tracking-widest mb-2 block flex items-center gap-2">
                       Project Extension Date
                    </label>
                    <input 
                      type="date" 
                      className="w-full flex h-14 rounded-xl border border-input/50 bg-white dark:bg-bg-main shadow-sm px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary transition-all font-bold text-text-primary"
                      min={new Date(booking.endDate).toISOString().split('T')[0]}
                      value={newEndDate}
                      onChange={(e) => setNewEndDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-black text-text-muted uppercase tracking-widest mb-2 block flex items-center gap-2">
                       Notes (Optional)
                    </label>
                    <textarea 
                      className="w-full min-h-[100px] rounded-xl border border-input/50 bg-white dark:bg-bg-main shadow-sm px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all placeholder:text-text-muted/60 resize-none font-medium"
                      placeholder="Briefly explain the reason for the extension request..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex gap-3 mt-10">
                  <Button variant="outline" className="flex-1 rounded-xl h-12 font-bold hover:bg-bg-main" onClick={() => setIsExtending(false)}>Cancel</Button>
                  <Button 
                    className="flex-1 rounded-xl h-12 shadow-lg font-bold hover:-translate-y-0.5 transition-all text-white bg-text-primary hover:bg-black"
                    disabled={!newEndDate || requestExtension.isPending}
                    onClick={() => requestExtension.mutate({ bookingId: booking.id, newEndDate, notes })}
                  >
                    {requestExtension.isPending ? <Loader2 size={16} className="animate-spin" /> : "Request Extension"}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </>
    );
  }

  // 2. Vendor Action: Handle Request
  if (isVendor && booking.extensionStatus === 'pending') {
    return (
      <div className="flex items-center gap-2 mt-1">
        <Button 
          variant="outline" 
          size="sm" 
          className="h-8 px-3 text-xs font-bold border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-colors bg-white shadow-sm rounded-lg"
          onClick={() => handleExtension.mutate({ bookingId: booking.id, action: 'reject' })}
        >
          Reject
        </Button>
        <Button 
          size="sm" 
          className="h-8 px-4 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-md hover:shadow-lg transition-all rounded-lg"
          onClick={() => handleExtension.mutate({ bookingId: booking.id, action: 'approve' })}
        >
          Approve
        </Button>
      </div>
    );
  }

  return null;
}

function CalendarIcon({ size, className }: { size: number, className?: string }) {
  return <Clock size={size} className={className} />;
}





