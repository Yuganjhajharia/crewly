"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { trpc } from "@/lib/trpc/client";
import { formatDate, formatCurrency } from "@/lib/utils";
import {
  Check, X, Calendar, Inbox, Loader2, Clock, Building2,
  User, ArrowRight, Briefcase, AlertCircle, CheckCircle2,
  XCircle, MapPin, Mail, Sparkles,
} from "lucide-react";
import { useState } from "react";

export default function RequestsPage() {
  const { data: allBookings = [], isLoading: loadingBookings } = trpc.bookings.getMine.useQuery();
  const { data: myContractors = [], isLoading: loadingContractors } = trpc.contractors.getMine.useQuery();
  const isLoading = loadingBookings || loadingContractors;

  const myBookings = allBookings.filter((b) =>
    myContractors.some((c) => c.id === b.contractorId)
  );

  const [filter, setFilter] = useState<string>("all");
  const [negotiatingId, setNegotiatingId] = useState<number | null>(null);
  const [counterRate, setCounterRate] = useState<string>("");
  const [counterNote, setCounterNote] = useState<string>("");
  const utils = trpc.useUtils();

  const updateStatus = trpc.bookings.updateStatus.useMutation({
    onSuccess: () => utils.bookings.getMine.invalidate(),
  });

  const counterOffer = trpc.bookings.counterOffer.useMutation({
    onSuccess: () => {
      utils.bookings.getMine.invalidate();
      setNegotiatingId(null);
    },
  });

  const handleExtension = trpc.bookings.handleExtension.useMutation({
    onSuccess: () => utils.bookings.getMine.invalidate(),
  });

  const pendingBookings = myBookings.filter(
    (b) => b.status === "pending" || b.extensionStatus === "pending"
  );
  const confirmedBookings = myBookings.filter((b) => b.status === "confirmed");
  const declinedBookings = myBookings.filter((b) => b.status === "declined");
  const completedBookings = myBookings.filter((b) => b.status === "completed");

  const filteredPast = myBookings.filter((b) => {
    if (b.extensionStatus === "pending") return false;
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
      <div>
        <p className="text-xs font-medium text-text-muted uppercase tracking-widest mb-1">Vendor</p>
        <h1 className="text-2xl font-semibold text-text-primary tracking-tight">Incoming Requests</h1>
        <p className="text-sm text-text-secondary mt-1">Review, accept, or decline booking requests from clients</p>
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
              <AlertCircle size={14} className="text-callout" />
              <span className="text-xs font-medium text-callout">Action Required</span>
            </div>
            <span className="text-sm text-text-secondary">
              {pendingBookings.length} pending request{pendingBookings.length !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="space-y-5">
            {pendingBookings.map((booking) => (
              <Card key={booking.id} className="overflow-hidden border-t-2 border-t-primary">
                <div className="p-6">
                  {/* Header row */}
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 mb-5">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        {booking.extensionStatus === "pending" ? (
                          <span className="px-2.5 py-1 bg-warning text-callout text-[10px] font-medium uppercase tracking-widest rounded-md border border-border">
                            Extension Request
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-bg-section text-text-secondary text-[10px] font-medium uppercase tracking-widest rounded-md border border-border">
                            Action Required
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-xs text-text-muted">
                          <Clock size={12} /> {formatDate(booking.createdAt)}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-text-primary mb-2">{booking.jobTitle}</h3>
                      <div className="flex flex-wrap gap-2">
                        <span className="flex items-center gap-1.5 text-xs text-text-secondary bg-bg-section px-2.5 py-1 rounded-lg border border-border">
                          <Building2 size={12} className="text-text-muted" />
                          {booking.clientCompany || "Unknown Client"}
                        </span>
                        {booking.clientEmail && (
                          <span className="flex items-center gap-1.5 text-xs text-text-secondary bg-bg-section px-2.5 py-1 rounded-lg border border-border">
                            <Mail size={12} className="text-text-muted" />
                            {booking.clientEmail}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Estimated value */}
                    <div className="shrink-0 bg-bg-section border border-border rounded-xl p-4 flex flex-col items-end min-w-[148px]">
                      <p className="text-[10px] font-medium text-text-muted uppercase tracking-wider mb-1">Est. Value</p>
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

                  {/* Extension note */}
                  {booking.extensionStatus === "pending" && booking.extensionNotes && (
                    <div className="bg-info p-4 rounded-xl border border-border mb-5">
                      <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-widest text-text-secondary mb-2">
                        <AlertCircle size={12} /> Client's Extension Note
                      </p>
                      <p className="text-sm text-text-secondary italic">"{booking.extensionNotes}"</p>
                    </div>
                  )}

                  {/* Negotiation block */}
                  {(booking.negotiatedRate || booking.negotiationNote) && (
                    <div className="bg-warning p-4 rounded-xl border border-border mb-5">
                      <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-widest text-callout mb-3">
                        <ArrowRight size={12} /> Rate Proposal
                      </p>
                      <div className="flex flex-wrap gap-5 mb-2">
                        {booking.negotiatedRate && (
                          <div>
                            <p className="text-[10px] text-text-muted uppercase mb-0.5">Client Proposed</p>
                            <p className="text-sm font-semibold text-text-primary">{formatCurrency(booking.negotiatedRate)}</p>
                          </div>
                        )}
                        <div>
                          <p className="text-[10px] text-text-muted uppercase mb-0.5">Original Rate</p>
                          <p className="text-sm text-text-secondary line-through">{formatCurrency(booking.contractorDayRate || 0)}</p>
                        </div>
                      </div>
                      {booking.negotiationNote && (
                        <div className="text-sm text-text-secondary bg-white p-3 rounded-lg border border-border">
                          {booking.negotiationNote}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Counter offer form */}
                  {negotiatingId === booking.id && (
                    <div className="bg-bg-section p-4 rounded-xl border border-border mb-5 space-y-3">
                      <p className="text-sm font-medium text-text-primary">Make a Counter Offer</p>
                      <Input
                        label="Counter Rate Amount"
                        type="number"
                        placeholder="e.g. 500"
                        value={counterRate}
                        onChange={(e) => setCounterRate(e.target.value)}
                      />
                      <Textarea
                        label="Note to Client"
                        placeholder="Explain your counter offer..."
                        rows={2}
                        value={counterNote}
                        onChange={(e) => setCounterNote(e.target.value)}
                      />
                      <div className="flex gap-2">
                        <Button
                          onClick={() =>
                            counterOffer.mutate({
                              bookingId: booking.id,
                              counterOfferRate: parseInt(counterRate),
                              negotiationNote: counterNote,
                            })
                          }
                          disabled={counterOffer.isPending || !counterRate}
                          className="gap-2"
                        >
                          {counterOffer.isPending && <Loader2 size={14} className="animate-spin" />}
                          Submit Counter Offer
                        </Button>
                        <Button variant="ghost" onClick={() => setNegotiatingId(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-border">
                    {booking.extensionStatus === "pending" ? (
                      <>
                        <Button
                          className="flex-[2] gap-2"
                          disabled={handleExtension.isPending}
                          onClick={() => handleExtension.mutate({ bookingId: booking.id, action: "approve" })}
                        >
                          {handleExtension.isPending ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                          Approve Extension
                        </Button>
                        <Button
                          variant="secondary"
                          className="flex-1 gap-2"
                          disabled={handleExtension.isPending}
                          onClick={() => handleExtension.mutate({ bookingId: booking.id, action: "reject" })}
                        >
                          <X size={15} /> Decline Extension
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          className="flex-[2] gap-2"
                          disabled={updateStatus.isPending}
                          onClick={() => updateStatus.mutate({ bookingId: booking.id, status: "confirmed" })}
                        >
                          {updateStatus.isPending ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                          Accept Request
                        </Button>
                        <Button
                          variant="secondary"
                          className="flex-1 gap-2"
                          disabled={updateStatus.isPending || negotiatingId === booking.id}
                          onClick={() => {
                            setNegotiatingId(booking.id);
                            setCounterRate(booking.contractorDayRate?.toString() || "");
                          }}
                        >
                          Counter Offer
                        </Button>
                        <Button
                          variant="secondary"
                          className="flex-1 gap-2"
                          disabled={updateStatus.isPending}
                          onClick={() => updateStatus.mutate({ bookingId: booking.id, status: "declined" })}
                        >
                          <X size={15} /> Decline
                        </Button>
                      </>
                    )}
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
                    <th className="px-5 py-3 hidden md:table-cell">Client</th>
                    <th className="px-5 py-3">Dates</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredPast.map((booking) => (
                    <tr key={booking.id} className="hover:bg-bg-main/60 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 bg-bg-section rounded-lg flex items-center justify-center shrink-0 border border-border">
                            <Briefcase size={14} className="text-text-secondary" />
                          </div>
                          <span className="text-sm font-medium text-text-primary">{booking.jobTitle}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-text-secondary">{booking.contractorName}</td>
                      <td className="px-5 py-3.5 text-sm text-text-secondary hidden md:table-cell">
                        {booking.clientCompany || "—"}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-text-secondary whitespace-nowrap">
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
          <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-border rounded-2xl">
            <div className="w-12 h-12 bg-bg-section rounded-2xl flex items-center justify-center mb-3 border border-border">
              <Inbox size={20} className="text-text-muted" />
            </div>
            <h3 className="text-base font-semibold text-text-primary mb-1">No request history</h3>
            <p className="text-sm text-text-secondary max-w-sm">
              {myBookings.length === 0
                ? "Booking requests from clients will appear here once your contractors are visible."
                : "No requests match the selected filter."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
