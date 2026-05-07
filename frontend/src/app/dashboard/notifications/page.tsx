"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Bell,
  CheckCircle,
  XCircle,
  Clock,
  ArrowRightLeft,
  Check,
  Loader2,
  Sparkles,
  FileText,
  Network,
  UserPlus,
} from "lucide-react";
import { trpc } from "@/lib/trpc/client";

const notifConfig: Record<string, { icon: React.ElementType; bg: string; text: string; label: string }> = {
  booking_request: {
    icon: Clock,
    bg: "bg-amber-50 border border-amber-100",
    text: "text-amber-600",
    label: "Booking Request",
  },
  booking_accepted: {
    icon: CheckCircle,
    bg: "bg-emerald-50 border border-emerald-100",
    text: "text-emerald-600",
    label: "Accepted",
  },
  booking_declined: {
    icon: XCircle,
    bg: "bg-red-50 border border-red-100",
    text: "text-red-500",
    label: "Declined",
  },
  status_change: {
    icon: ArrowRightLeft,
    bg: "bg-blue-50 border border-blue-100",
    text: "text-blue-600",
    label: "Status Update",
  },
  requirement_posted: {
    icon: Sparkles,
    bg: "bg-purple-50 border border-purple-100",
    text: "text-purple-600",
    label: "New Requirement",
  },
  proposal_received: {
    icon: FileText,
    bg: "bg-teal-50 border border-teal-100",
    text: "text-teal-600",
    label: "Proposal",
  },
  connection_request: {
    icon: UserPlus,
    bg: "bg-indigo-50 border border-indigo-100",
    text: "text-indigo-600",
    label: "Connection Request",
  },
  connection_approved: {
    icon: Network,
    bg: "bg-emerald-50 border border-emerald-100",
    text: "text-emerald-600",
    label: "Connected",
  },
  connection_rejected: {
    icon: XCircle,
    bg: "bg-red-50 border border-red-100",
    text: "text-red-500",
    label: "Connection Declined",
  },
};

const fallbackConfig = {
  icon: Bell,
  bg: "bg-gray-50 border border-gray-100",
  text: "text-gray-500",
  label: "Notification",
};

function relativeTime(date: Date | string) {
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function NotificationsPage() {
  const router = useRouter();
  const utils = trpc.useUtils();
  const { data: notifications = [], isLoading } = trpc.notifications.getMine.useQuery();

  const markAllRead = trpc.notifications.markAllRead.useMutation({
    onSuccess: () => utils.notifications.getMine.invalidate(),
  });

  const markRead = trpc.notifications.markRead.useMutation({
    onSuccess: () => utils.notifications.getMine.invalidate(),
  });

  const handleNotifClick = (notif: (typeof notifications)[0]) => {
    if (!notif.isRead) markRead.mutate({ id: notif.id });
    if ((notif as any).relatedConnectionId) router.push("/dashboard/my-network");
    else if (notif.relatedRequirementId) router.push("/dashboard/my-requirements");
    else if (notif.relatedBookingId) router.push("/dashboard/requests");
  };

  const hasUnread = notifications.some((n) => !n.isRead);

  useEffect(() => {
    if (hasUnread && !markAllRead.isPending) markAllRead.mutate();
  }, [hasUnread]);

  const unread = notifications.filter((n) => !n.isRead);
  const read = notifications.filter((n) => n.isRead);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">Notifications</h1>
          <p className="text-sm text-text-secondary mt-0.5">
            {unread.length > 0
              ? `${unread.length} unread notification${unread.length !== 1 ? "s" : ""}`
              : "You're all caught up"}
          </p>
        </div>
        {unread.length > 0 && (
          <Button
            variant="secondary"
            size="sm"
            className="gap-1.5 text-xs font-semibold h-8"
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending}
          >
            <Check size={13} strokeWidth={2.5} />
            {markAllRead.isPending ? "Marking..." : "Mark all read"}
          </Button>
        )}
      </div>

      {/* Empty state */}
      {notifications.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 bg-bg-section rounded-2xl flex items-center justify-center mb-4 border border-border">
            <Bell size={28} className="text-text-muted" />
          </div>
          <h3 className="text-base font-bold text-text-primary mb-1">No notifications yet</h3>
          <p className="text-sm text-text-secondary max-w-xs leading-relaxed">
            You'll be notified about booking requests, confirmations, and status changes.
          </p>
        </div>
      )}

      {/* Unread */}
      {unread.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-[11px] font-bold text-text-secondary uppercase tracking-widest">New</span>
            <div className="flex-1 h-px bg-border/50" />
            <span className="text-[11px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">{unread.length}</span>
          </div>
          <div className="space-y-2">
            {unread.map((notif) => {
              const config = notifConfig[notif.type] ?? fallbackConfig;
              const Icon = config.icon;
              return (
                <button
                  key={notif.id}
                  onClick={() => handleNotifClick(notif)}
                  className="w-full text-left flex items-start gap-3.5 px-4 py-3.5 rounded-xl bg-white border border-primary/15 hover:border-primary/30 hover:bg-primary/[0.02] transition-all duration-200 shadow-sm group"
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${config.bg} ${config.text}`}>
                    <Icon size={16} strokeWidth={2} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${config.text}`}>{config.label}</span>
                    </div>
                    <p className="text-sm font-medium text-text-primary leading-snug">{notif.message}</p>
                    <p className="text-xs text-text-muted mt-1">{relativeTime(notif.createdAt)}</p>
                  </div>
                  <div className="w-2 h-2 bg-primary rounded-full shrink-0 mt-2" />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Read */}
      {read.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-[11px] font-bold text-text-secondary uppercase tracking-widest">Earlier</span>
            <div className="flex-1 h-px bg-border/50" />
          </div>
          <div className="space-y-1.5">
            {read.map((notif) => {
              const config = notifConfig[notif.type] ?? fallbackConfig;
              const Icon = config.icon;
              return (
                <button
                  key={notif.id}
                  onClick={() => handleNotifClick(notif)}
                  className="w-full text-left flex items-start gap-3.5 px-4 py-3 rounded-xl bg-white border border-border/50 hover:border-border hover:bg-bg-main/60 transition-all duration-200 group"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 opacity-60 ${config.bg} ${config.text}`}>
                    <Icon size={14} strokeWidth={2} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-text-secondary leading-snug group-hover:text-text-primary transition-colors">{notif.message}</p>
                    <p className="text-xs text-text-muted mt-0.5">{relativeTime(notif.createdAt)}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
