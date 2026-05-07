"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc/client";
import { formatDate, formatCurrency } from "@/lib/utils";
import { useAuth } from "@/store/AuthContext";
import {
  Check, X, Calendar, Loader2, Clock, User, Briefcase,
  CheckCircle2, XCircle, MapPin, ArrowRight, Sparkles, AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";

export default function MyRequestsPage() {
  const { data: allBookings = [], isLoading } = trpc.bookings.getMine.useQuery();
  const { user } = useAuth();
  const myBookings = allBookings.filter((b) => b.clientId === user?.id);

  const [filter, setFilter] = useState<string>("all");
  const utils = trpc.useUtils();

  const updateStatus = trpc.bookings.updateStatus.useMutation({
    onSuccess: () => {
      utils.bookings.getMine.invalidate();
      utils.contractors.getMine.invalidate();
      utils.contractors.getAll.invalidate();
    },
  });

  const acceptCounterOffer = trpc.bookings.acceptCounterOffer.useMutation({
    onSuccess: () => utils.bookings.getMine.invalidate(),
  });

  const pendingBookings = myBookings.filter((b) => b.status === "pending");
  const confirmedBookings = myBookings.filter((b) => b.status === "confirmed");
  const declinedBookings = myBookings.filter((b) => b.status === "declined");
  const completedBookings = myBookings.filter((b) => b.status === "completed");

  const filteredPast = myBookings.filter((b) => {
    if (filter === "all") return b.status !== "pending";
    return b.status === filter;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-text-muted uppercase tracking-widest mb-1">Client</p>
          <h1 className="text-2xl font-semibold text-text-primary tracking-tight">My Requests</h1>
          <p className="text-sm text-text-secondary mt-1">Track booking requests awaiting vendor approval</p>
        </div>
        <Link href="/dashboard/browse">
          <Button className="gap-2 shrink-0">
            <User size={15} /> Browse Resources
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Pending", count: pendingBookings.length, icon: Clock, bg: "bg-warning" },
          { label: "Confirmed", count: confirmedBookings.length, icon: CheckCircle2, bg: "bg-secondary" },
          { label: "Declined", count: declinedBookings.length, icon: XCircle, bg: "bg-error" },
          { label: "Completed", count: completedBookings.length, icon: Briefcase, bg: "bg-info" },
        ].map((stat) => (
          <div key={stat.label} className="bg-bg-section rounded-2xl p-5 border border-border">
            <div className={`w-9 h-9 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
              <stat.icon size={17} className="text-text-primary" />
            </div>
            <p className="text-xl font-semibold text-text-primary">{stat.count}</p>
            <p className="text-xs text-text-secondary mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Pending */}
      {pendingBookings.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-warning border border-border rounded-lg">
              <Clock size={14} className="text-callout" />
              <span className="text-xs font-medium text-callout">Awaiting Approval</span>
            </div>
            <span className="text-sm text-text-secondary">
              {pendingBookings.length} pending request{pendingBookings.length !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="space-y-5">
            {pendingBookings.map((booking) => (
              <Card key={booking.id} className="overflow-hidden border-t-2 border-t-primary">
                <div className="p-6">
                  {/* Header */}
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 mb-5">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        {booking.extensionStatus === "pending" ? (
                          <span className="px-2.5 py-1 bg-warning text-callout text-[10px] font-medium uppercase tracking-widest rounded-md border border-border">
                            Extension Requested
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-bg-section text-text-secondary text-[10px] font-medium uppercase tracking-widest rounded-md border border-border">
                            Pending Vendor Response
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-xs text-text-muted">
                          <Clock size={12} /> Requested {formatDate(booking.createdAt)}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-text-primary">{booking.jobTitle}</h3>
                    </div>

                    {/* Estimated cost */}
                    <div className="shrink-0 bg-bg-section border border-border rounded-xl p-4 flex flex-col items-end min-w-[148px]">
                      <p className="text-[10px] font-medium text-text-muted uppercase tracking-wider mb-1">
                        Est. Cost
                      </p>
                      {booking.contractorDayRate ? (() => {
                        const days = Math.max(1, Math.ceil((new Date(booking.endDate).getTime() - new Date(booking.startDate).getTime()) / (1000 * 60 * 60 * 24)));
                        const workDays = Math.max(1, Math.round(days * (5 / 7)));
                        return (
                          <div className="flex flex-col items-end">
                            <span className="text-xl font-semibold text-text-primary">
                              {formatCurrency(booking.contractorDayRate * workDays)}
                            </span>
                            <span className="text-[10px] text-text-muted mt-0.5">{workDays} work days</span>
                          </div>
                        );
                      })() : (
                        <span className="text-lg font-medium text-text-muted">TBD</span>
                      )}
                    </div>
                  </div>

                  {/* Scope */}
                  <div className="bg-bg-section p-4 rounded-xl border border-border mb-5">
                    <p className="text-[10px] font-medium uppercase tracking-widest text-text-muted mb-1.5">
                      Job Description
                    </p>
                    <p className="text-sm text-text-secondary leading-relaxed">{booking.projectScope}</p>
                  </div>

                  {/* Contractor + Timeline */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
                    <div className="bg-bg-section rounded-xl p-4 border border-border">
                      <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-widest text-text-muted mb-3">
                        <User size={12} /> Requested Resource
                      </p>
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 bg-white rounded-full flex items-center justify-center border border-border shrink-0">
                          <span className="text-primary font-semibold text-sm">
                            {(booking.contractorName || "?").charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-text-primary">{booking.contractorName || "Unknown"}</p>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {booking.contractorTrade && (
                              <span className="px-2 py-0.5 bg-white border border-border rounded text-[11px] text-text-secondary">
                                {booking.contractorTrade}
                              </span>
                            )}
                            {booking.contractorExperience && (
                              <span className="px-2 py-0.5 bg-white border border-border rounded text-[11px] text-text-secondary">
                                {booking.contractorExperience} yrs
                              </span>
                            )}
                            {booking.contractorLocation && (
                              <span className="px-2 py-0.5 bg-white border border-border rounded text-[11px] text-text-secondary flex items-center gap-1">
                                <MapPin size={9} /> {booking.contractorLocation}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className={`bg-bg-section rounded-xl p-4 border flex flex-col justify-center ${booking.extensionStatus === "pending" ? "border-warning" : "border-border"}`}>
                      <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-widest text-text-muted mb-3">
                        <Calendar size={12} /> Project Timeline
                      </p>
                      {booking.extensionStatus === "pending" && booking.requestedEndDate ? (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between bg-white border border-border rounded-lg px-3 py-2 opacity-60">
                            <span className="text-[10px] text-text-muted">Current End</span>
                            <span className="text-sm font-medium line-through text-text-secondary">
                              {formatDate(booking.endDate)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between bg-warning border border-border rounded-lg px-3 py-2">
                            <span className="text-[10px] text-callout flex items-center gap-1">
                              <Sparkles size={10} /> Proposed End
                            </span>
                            <span className="text-sm font-semibold text-text-primary">
                              {formatDate(booking.requestedEndDate)}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          <div className="flex-1 bg-white border border-border rounded-lg p-2.5 text-center">
                            <p className="text-[10px] text-text-muted mb-1">Start</p>
                            <p className="text-sm font-medium text-text-primary">{formatDate(booking.startDate)}</p>
                          </div>
                          <ArrowRight size={14} className="text-text-muted shrink-0" />
                          <div className="flex-1 bg-white border border-border rounded-lg p-2.5 text-center">
                            <p className="text-[10px] text-text-muted mb-1">End</p>
                            <p className="text-sm font-medium text-text-primary">{formatDate(booking.endDate)}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Extension notes */}
                  {booking.extensionStatus === "pending" && booking.extensionNotes && (
                    <div className="bg-info p-4 rounded-xl border border-border mb-5">
                      <p className="flex items-center gap-1.5 text-[10px] font-medium text-text-secondary uppercase tracking-widest mb-2">
                        <AlertCircle size={12} /> Your Extension Note
                      </p>
                      <p className="text-sm text-text-secondary italic">"{booking.extensionNotes}"</p>
                    </div>
                  )}

                  {/* Negotiation */}
                  {(booking.counterOfferRate || booking.negotiatedRate || booking.negotiationNote) && (
                    <div className="bg-info p-4 rounded-xl border border-border mb-5">
                      <p className="flex items-center gap-1.5 text-[10px] font-medium text-text-secondary uppercase tracking-widest mb-3">
                        <ArrowRight size={12} /> Negotiation Status
                      </p>
                      <div className="flex flex-wrap gap-6 mb-2">
                        {booking.negotiatedRate && (
                          <div>
                            <p className="text-[10px] text-text-muted uppercase mb-0.5">Your Proposal</p>
                            <p className="text-sm font-medium text-text-secondary">{formatCurrency(booking.negotiatedRate)}</p>
                          </div>
                        )}
                        {booking.counterOfferRate && (
                          <div>
                            <p className="text-[10px] text-callout uppercase mb-0.5 flex items-center gap-1">
                              <AlertCircle size={10} /> Vendor Counter
                            </p>
                            <p className="text-sm font-semibold text-text-primary">{formatCurrency(booking.counterOfferRate)}</p>
                          </div>
                        )}
                        <div>
                          <p className="text-[10px] text-text-muted uppercase mb-0.5">Original Rate</p>
                          <p className="text-sm text-text-secondary line-through">{formatCurrency(booking.contractorDayRate || 0)}</p>
                        </div>
                      </div>
                      {booking.negotiationNote && (
                        <div className="text-sm text-text-secondary bg-white p-3 rounded-lg border border-border">
                          <span className="font-medium text-text-primary mr-1.5">Note:</span>
                          {booking.negotiationNote}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-wrap items-center justify-end gap-3 pt-5 border-t border-border">
                    {booking.counterOfferRate && (
                      <Button
                        className="gap-2"
                        disabled={acceptCounterOffer.isPending}
                        onClick={() => acceptCounterOffer.mutate({ bookingId: booking.id })}
                      >
                        {acceptCounterOffer.isPending ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Check size={15} />
                        )}
                        Accept Counter Offer
                      </Button>
                    )}
                    <Button
                      variant="secondary"
                      className="gap-2"
                      disabled={updateStatus.isPending || acceptCounterOffer.isPending}
                      onClick={() => updateStatus.mutate({ bookingId: booking.id, status: "cancelled" })}
                    >
                      {updateStatus.isPending ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <X size={15} />
                      )}
                      Cancel Request
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* History */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-text-primary">Request History</h2>
          <div className="flex p-1 bg-bg-section rounded-xl border border-border gap-0.5">
            {[
              { id: "all", label: "All" },
              { id: "confirmed", label: "Confirmed" },
              { id: "declined", label: "Declined" },
              { id: "completed", label: "Completed" },
              { id: "cancelled", label: "Cancelled" },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                  filter === f.id
                    ? "bg-white text-text-primary shadow-sm"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredPast.length > 0 ? (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-bg-section border-b border-border text-xs font-medium text-text-muted uppercase tracking-wider">
                    <th className="px-5 py-3">Job Title</th>
                    <th className="px-5 py-3">Resource</th>
                    <th className="px-5 py-3 hidden md:table-cell">Dates</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredPast.map((booking) => (
                    <tr key={booking.id} className="hover:bg-bg-main/60 transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="text-sm font-medium text-text-primary">{booking.jobTitle}</p>
                        <p className="text-xs text-text-muted mt-0.5 md:hidden">{formatDate(booking.startDate)}</p>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-text-secondary">
                        {booking.contractorName || "Unknown"}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-text-secondary hidden md:table-cell">
                        {formatDate(booking.startDate)} – {formatDate(booking.endDate)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={booking.status as any}>{booking.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <EmptyState
            title="No history found"
            description="You haven't made any resource requests yet. Browse the network to find talent."
            imageSrc="/illustrations/empty-requests.png"
            primaryAction={{
              label: "Browse Resources",
              onClick: () => (window.location.href = "/dashboard/browse"),
            }}
          />
        )}
      </div>
    </div>
  );
}
