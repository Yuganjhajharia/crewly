"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { trpc } from "@/lib/trpc/client";
import { formatDate } from "@/lib/utils";
import {
  Check, X, Calendar, Inbox, Loader2, Clock, Building2,
  User, ArrowRight, Bell, Filter, ChevronDown, Briefcase,
  AlertCircle, CheckCircle2, XCircle, IndianRupee, MapPin, Wrench, Mail, Sparkles
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatCurrency } from "@/lib/utils";
import { useAuth } from "@/store/AuthContext";

export default function RequestsPage() {
  const { data: allBookings = [], isLoading: loadingBookings } = trpc.bookings.getMine.useQuery();
  const { data: myContractors = [], isLoading: loadingContractors } = trpc.contractors.getMine.useQuery();
  
  const isLoading = loadingBookings || loadingContractors;

  // Vendors only see requests made TO them for their contractors
  const myBookings = allBookings.filter(b => myContractors.some(c => c.id === b.contractorId));

  const [filter, setFilter] = useState<string>("all");
  const utils = trpc.useUtils();

  const updateStatus = trpc.bookings.updateStatus.useMutation({
    onSuccess: () => {
      utils.bookings.getMine.invalidate();
      utils.contractors.getMine.invalidate();
      utils.contractors.getAll.invalidate();
      alert("Status updated successfully")
    },
    onError: (err) => {
      console.error("Mutation failed: ", err);
      alert("Error: " + err.message);
    }
  });

  const counterOffer = trpc.bookings.counterOffer.useMutation({
    onSuccess: () => {
      utils.bookings.getMine.invalidate();
      alert("Counter offer sent successfully");
      setNegotiatingId(null);
    },
    onError: (err) => {
      console.error("Mutation failed: ", err);
      alert("Error: " + err.message);
    }
  });

  const handleExtension = trpc.bookings.handleExtension.useMutation({
    onSuccess: () => {
      utils.bookings.getMine.invalidate();
      alert("Extension request updated successfully");
    },
    onError: (err) => {
      console.error("Mutation failed: ", err);
      alert("Error: " + err.message);
    }
  });

  const [negotiatingId, setNegotiatingId] = useState<number | null>(null);
  const [counterRate, setCounterRate] = useState<string>("");
  const [counterNote, setCounterNote] = useState<string>("");

  const pendingBookings = myBookings.filter((b) => b.status === "pending" || b.extensionStatus === "pending");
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
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-primary/20 rounded-full"></div>
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
        </div>
        <p className="text-text-secondary font-medium mt-4 animate-pulse">Loading requests...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-3 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest">
            <Bell size={14} /> Request Center
          </div>
          <h1 className="text-3xl font-bold text-text-primary tracking-tight">Incoming Requests</h1>
          <p className="text-text-secondary mt-1 text-lg">
            Review, accept, or decline booking requests from clients.
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Pending", count: pendingBookings.length, icon: Clock, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200" },
          { label: "Confirmed", count: confirmedBookings.length, icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200" },
          { label: "Declined", count: declinedBookings.length, icon: XCircle, color: "text-red-500", bg: "bg-red-50", border: "border-red-200" },
          { label: "Completed", count: completedBookings.length, icon: Briefcase, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-200" },
        ].map((stat) => (
          <Card key={stat.label} className={`flex items-center gap-4 border ${stat.border} ${stat.bg}/30 shadow-sm`}>
            <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center shrink-0`}>
              <stat.icon size={22} className={stat.color} />
            </div>
            <div>
              <p className="text-2xl font-bold text-text-primary">{stat.count}</p>
              <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">{stat.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Pending Requests - Action Required */}
      {pendingBookings.length > 0 && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg">
              <AlertCircle size={16} className="text-amber-600" />
              <span className="text-sm font-bold text-amber-700">Action Required</span>
            </div>
            <span className="text-sm text-text-secondary">{pendingBookings.length} pending request{pendingBookings.length !== 1 ? 's' : ''}</span>
          </div>

          <div className="space-y-6">
            {pendingBookings.map((booking, index) => (
              <Card
                key={booking.id}
                className="overflow-hidden border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 group bg-white"
              >
                {/* Top Banner indicating status */}
                <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 to-amber-500"></div>

                <div className="p-6">
                  {/* Header Row */}
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        {booking.extensionStatus === 'pending' ? (
                          <div className="px-2.5 py-1 bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest rounded-md border border-amber-600 shadow-sm animate-pulse ring-2 ring-amber-500/20">
                            Extension Request
                          </div>
                        ) : (
                          <div className="px-2.5 py-1 bg-amber-100/80 text-amber-700 text-[10px] font-black uppercase tracking-widest rounded-md border border-amber-300">
                            Action Required
                          </div>
                        )}
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-text-muted">
                          <Clock size={13} /> Requested {formatDate(booking.createdAt)}
                        </span>
                      </div>

                      <h3 className="text-xl font-bold text-text-primary mb-2 group-hover:text-primary transition-colors">
                        {booking.jobTitle}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-text-secondary font-medium">
                        <span className="flex items-center gap-1.5 text-text-primary bg-bg-section px-2.5 py-1 rounded-md border border-border/50">
                          <Building2 size={14} className="text-primary" />
                          {booking.clientCompany || 'Unknown Client'}
                        </span>
                        {booking.clientEmail && (
                          <span className="flex items-center gap-1.5 text-text-secondary bg-bg-section px-2.5 py-1 rounded-md border border-border/50">
                            <Mail size={14} />
                            {booking.clientEmail}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Value Badge */}
                    <div className="shrink-0 bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex flex-col items-end min-w-[160px]">
                      <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">Estimated Value</p>
                      {booking.contractorDayRate ? (() => {
                        const days = Math.max(1, Math.ceil((new Date(booking.endDate).getTime() - new Date(booking.startDate).getTime()) / (1000 * 60 * 60 * 24)));
                        const workDays = Math.max(1, Math.round(days * (5 / 7)));
                        return (
                          <div className="flex flex-col items-end">
                            <span className="text-2xl font-black text-emerald-700 tracking-tight leading-none">{formatCurrency(booking.contractorDayRate * workDays)}</span>
                            <span className="text-[10px] font-semibold text-emerald-600/80 mt-1 uppercase tracking-wider">{workDays} work days</span>
                          </div>
                        );
                      })() : (
                        <span className="text-xl font-bold text-text-muted">TBD</span>
                      )}
                    </div>
                  </div>

                  <div className="bg-bg-main/50 p-4 rounded-xl border border-border/40 mb-6 relative">
                    <div className="absolute top-0 left-4 -translate-y-1/2 bg-white px-2">
                      <span className="text-[10px] font-black text-text-muted uppercase tracking-widest">Job Description</span>
                    </div>
                    <p className="text-text-secondary text-sm leading-relaxed mt-1">
                      {booking.projectScope}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                    {/* Contractor Match */}
                    <div className="bg-bg-section rounded-xl p-4 border border-border/50">
                      <p className="flex items-center gap-1.5 text-[10px] font-black text-text-secondary uppercase tracking-widest mb-3">
                        <User size={13} /> Requested Resource
                      </p>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-white shadow-sm rounded-full flex items-center justify-center border border-border">
                          <span className="text-primary font-bold text-sm">{(booking.contractorName || '?').charAt(0)}</span>
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-text-primary">{booking.contractorName || 'Unknown'}</p>
                          <div className="flex flex-wrap items-center gap-2 mt-2">
                            {booking.contractorTrade && (
                              <span className="px-2 py-0.5 bg-white border border-border shadow-sm rounded-md text-[11px] font-bold text-text-primary tracking-wide">
                                {booking.contractorTrade}
                              </span>
                            )}
                            {booking.contractorExperience && (
                              <span className="px-2 py-0.5 bg-white border border-border shadow-sm rounded-md text-[11px] font-bold text-text-primary tracking-wide">
                                {booking.contractorExperience} YRS
                              </span>
                            )}
                            {booking.contractorLocation && (
                              <span className="px-2 py-0.5 bg-white border border-border shadow-sm rounded-md text-[11px] font-bold text-text-secondary flex items-center gap-1 tracking-wide">
                                <MapPin size={10} /> {booking.contractorLocation}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Timeline */}
                    <div className={`bg-bg-section rounded-xl p-4 border flex flex-col justify-center ${booking.extensionStatus === 'pending' ? 'border-amber-200' : 'border-border/50'}`}>
                      <p className="flex items-center gap-1.5 text-[10px] font-black text-text-secondary uppercase tracking-widest mb-3">
                        <Calendar size={13} /> Project Timeline
                      </p>
                      
                      {booking.extensionStatus === 'pending' && booking.requestedEndDate ? (
                        <div className="flex flex-col gap-3 w-full">
                           <div className="flex items-center justify-between bg-white border border-border/80 rounded-lg px-3 py-2 opacity-60">
                             <span className="text-[10px] text-text-muted font-bold uppercase">Current End</span>
                             <span className="text-sm font-semibold line-through text-text-secondary">{formatDate(booking.endDate)}</span>
                           </div>
                           <div className="flex items-center justify-between bg-amber-50 border border-amber-300 rounded-lg px-3 py-2 shadow-sm">
                             <span className="text-[10px] text-amber-700 font-black uppercase tracking-widest flex items-center gap-1"><Sparkles size={10} /> Proposed End</span>
                             <span className="text-sm font-black text-amber-800">{formatDate(booking.requestedEndDate)}</span>
                           </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-4">
                          <div className="flex-1 bg-white border border-border rounded-lg p-2.5 text-center shadow-sm">
                            <p className="text-[10px] text-text-muted font-bold uppercase tracking-wider mb-1">Start Date</p>
                            <p className="text-sm font-bold text-text-primary">{formatDate(booking.startDate)}</p>
                          </div>
                          <div className="w-4 h-[1px] bg-border/80"></div>
                          <div className="flex-1 bg-white border border-border rounded-lg p-2.5 text-center shadow-sm">
                            <p className="text-[10px] text-text-muted font-bold uppercase tracking-wider mb-1">End Date</p>
                            <p className="text-sm font-bold text-text-primary">{formatDate(booking.endDate)}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {booking.extensionStatus === 'pending' && booking.extensionNotes && (
                    <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-200/50 mb-6 flex flex-col gap-2">
                       <p className="flex items-center gap-1.5 text-[10px] font-black text-blue-700 uppercase tracking-widest mb-1">
                          <AlertCircle size={13} /> Client's Extension Note
                       </p>
                       <div className="text-sm text-text-secondary bg-white p-3 rounded-lg border border-blue-100 italic">
                          "{booking.extensionNotes}"
                       </div>
                    </div>
                  )}

                  {/* Negotiation Block */}
                  {(booking.negotiatedRate || booking.negotiationNote) && (
                    <div className="bg-amber-50/50 rounded-xl p-4 border border-amber-200/50 mb-6 flex flex-col gap-3">
                      <p className="flex items-center gap-1.5 text-[10px] font-black text-amber-700 uppercase tracking-widest mb-1">
                        <ArrowRight size={13} /> Rate Proposal & Notes
                      </p>
                      {booking.negotiatedRate && (
                        <div className="flex gap-4">
                          <div className="flex flex-col">
                            <span className="text-[11px] font-semibold text-text-muted uppercase">Client Proposed Rate</span>
                            <span className="text-base font-bold text-amber-700">{formatCurrency(booking.negotiatedRate)}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[11px] font-semibold text-text-muted uppercase">Original Rate</span>
                            <span className="text-base font-semibold text-text-secondary line-through">{formatCurrency(booking.contractorDayRate || 0)}</span>
                          </div>
                        </div>
                      )}
                      {booking.negotiationNote && (
                        <div className="text-sm text-text-secondary bg-white p-3 rounded-lg border border-amber-100">
                          {booking.negotiationNote}
                        </div>
                      )}
                    </div>
                  )}

                  {negotiatingId === booking.id && (
                    <div className="bg-primary/5 rounded-xl p-4 border border-primary/20 mb-6 flex flex-col gap-4 animate-in slide-in-from-top-2 duration-300">
                      <p className="text-sm font-bold text-primary">Make a Counter Offer</p>
                      <div className="grid grid-cols-2 gap-4">
                        <Input
                          label="Counter Rate Amount"
                          type="number"
                          placeholder="e.g. 500"
                          value={counterRate}
                          onChange={(e) => setCounterRate(e.target.value)}
                        />
                      </div>
                      <Textarea
                        label="Note to Client"
                        placeholder="Explain your counter offer..."
                        rows={2}
                        value={counterNote}
                        onChange={(e) => setCounterNote(e.target.value)}
                      />
                      <div className="flex gap-3 mt-2">
                        <Button 
                          onClick={() => {
                            counterOffer.mutate({
                              bookingId: booking.id,
                              counterOfferRate: parseInt(counterRate),
                              negotiationNote: counterNote
                            });
                          }}
                          disabled={counterOffer.isPending || !counterRate}
                        >
                          {counterOffer.isPending ? <Loader2 size={16} className="animate-spin" /> : "Submit Counter Offer"}
                        </Button>
                        <Button variant="ghost" onClick={() => setNegotiatingId(null)}>Cancel</Button>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3 pt-6 border-t border-border/50">
                    {booking.extensionStatus === 'pending' ? (
                      <>
                        <Button
                          className="flex-[2] gap-2 h-12 shadow-md hover:shadow-lg transition-all font-bold text-sm bg-text-primary text-white hover:bg-black rounded-xl"
                          disabled={handleExtension.isPending}
                          onClick={() => handleExtension.mutate({ bookingId: booking.id, action: "approve" })}
                        >
                          {handleExtension.isPending ? (
                            <Loader2 size={18} className="animate-spin" />
                          ) : (
                            <Check size={18} />
                          )}
                          Approve Extension
                        </Button>
                        <Button
                          variant="secondary"
                          className="flex-1 gap-2 h-12 border border-border shadow-sm hover:border-red-300 hover:text-red-700 hover:bg-red-50 transition-all font-bold text-sm rounded-xl"
                          disabled={handleExtension.isPending}
                          onClick={() => handleExtension.mutate({ bookingId: booking.id, action: "reject" })}
                        >
                          <X size={18} />
                          Decline Extension
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          className="flex-[2] gap-2 h-12 shadow-md hover:shadow-lg transition-all font-bold text-sm bg-text-primary text-white hover:bg-black rounded-xl"
                          disabled={updateStatus.isPending}
                          onClick={() => updateStatus.mutate({ bookingId: booking.id, status: "confirmed" })}
                        >
                          {updateStatus.isPending ? (
                            <Loader2 size={18} className="animate-spin" />
                          ) : (
                            <Check size={18} />
                          )}
                          Accept Rate & Request
                        </Button>
                        <Button
                          variant="secondary"
                          className="flex-1 gap-2 h-12 border border-border shadow-sm hover:border-primary hover:text-primary transition-all font-bold text-sm rounded-xl"
                          disabled={updateStatus.isPending || negotiatingId === booking.id}
                          onClick={() => {
                            setNegotiatingId(booking.id);
                            setCounterRate(booking.negotiatedRate ? booking.contractorDayRate?.toString() || "" : "");
                          }}
                        >
                          Counter Offer
                        </Button>
                        <Button
                          variant="secondary"
                          className="flex-1 gap-2 h-12 border border-border shadow-sm hover:border-red-300 hover:text-red-700 hover:bg-red-50 transition-all font-bold text-sm rounded-xl"
                          disabled={updateStatus.isPending}
                          onClick={() => updateStatus.mutate({ bookingId: booking.id, status: "declined" })}
                        >
                          <X size={18} />
                          Decline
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

      {/* Past Requests */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-text-primary">Request History</h2>
          <div className="flex p-1 bg-bg-section rounded-xl border border-border">
            {[
              { id: "all", label: "All" },
              { id: "confirmed", label: "Confirmed" },
              { id: "declined", label: "Declined" },
              { id: "completed", label: "Completed" },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg capitalize transition-all ${filter === f.id
                  ? "bg-white text-primary shadow-sm border border-border/50"
                  : "text-text-secondary hover:text-text-primary"
                  }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredPast.length > 0 ? (
          <Card className="overflow-hidden border-border/50 shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-bg-section/50 border-b border-border text-xs font-bold text-text-secondary uppercase tracking-wider">
                    <th className="p-4 pl-6 whitespace-nowrap">Job Title</th>
                    <th className="p-4 whitespace-nowrap">Resource</th>
                    <th className="p-4 whitespace-nowrap hidden md:table-cell">Client</th>
                    <th className="p-4 whitespace-nowrap">Dates</th>
                    <th className="p-4 whitespace-nowrap">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {filteredPast.map((booking) => (
                    <tr key={booking.id} className="hover:bg-bg-main/50 transition-colors group">
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                            <Briefcase size={15} className="text-primary" />
                          </div>
                          <span className="text-sm font-bold text-text-primary group-hover:text-primary transition-colors">{booking.jobTitle}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sm font-medium text-text-secondary">{booking.contractorName}</td>
                      <td className="p-4 text-sm text-text-secondary hidden md:table-cell">{booking.clientCompany || '—'}</td>
                      <td className="p-4 text-sm text-text-secondary whitespace-nowrap">
                        {formatDate(booking.startDate)} – {formatDate(booking.endDate)}
                      </td>
                      <td className="p-4">
                        <Badge
                          variant={booking.status as "pending" | "confirmed" | "declined" | "completed" | "cancelled"}
                        >
                          {booking.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed border-2 bg-transparent shadow-none">
            <div className="w-16 h-16 bg-bg-section rounded-full flex items-center justify-center mb-4">
              <Inbox size={28} className="text-text-muted" />
            </div>
            <h3 className="text-lg font-bold text-text-primary mb-1">No request history</h3>
            <p className="text-text-secondary text-sm max-w-sm">
              {myBookings.length === 0
                ? "Booking requests from clients will appear here. Make your contractors visible on the marketplace."
                : "No requests match the selected filter."}
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
