"use client";

import { useEffect } from "react";
import { Card } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

import { formatDate } from "@/lib/utils";
import {
  Bell,
  CheckCircle,
  XCircle,
  Clock,
  ArrowRightLeft,
  Check,
  Loader2,
} from "lucide-react";

import { trpc } from "@/lib/trpc/client";

const iconMap = {
  booking_request: Clock,
  booking_accepted: CheckCircle,
  booking_declined: XCircle,
  status_change: ArrowRightLeft,
};

const colorMap = {
  booking_request: "bg-warning text-yellow-700",
  booking_accepted: "bg-success-bg text-green-700",
  booking_declined: "bg-error text-red-700",
  status_change: "bg-secondary text-blue-700",
};

export default function NotificationsPage() {
  const router = useRouter();
  const utils = trpc.useUtils();
  const { data: notifications = [], isLoading } = trpc.notifications.getMine.useQuery();

  const markAllRead = trpc.notifications.markAllRead.useMutation({
    onSuccess: () => {
      utils.notifications.getMine.invalidate();
    },
  });

  const markRead = trpc.notifications.markRead.useMutation({
    onSuccess: () => {
      utils.notifications.getMine.invalidate();
    },
  });

    const handleNotifClick = (notif: any) => {
    if (!notif.isRead) markRead.mutate({ id: notif.id });
    if (notif.relatedRequirementId) router.push(`/dashboard/my-requirements`);
    else if (notif.relatedBookingId) router.push("/dashboard/requests");
  };
  const hasUnread = notifications.some((n) => !n.isRead);

  useEffect(() => {
    if (hasUnread && !markAllRead.isPending) {
      markAllRead.mutate();
    }
  }, [hasUnread]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const unread = notifications.filter((n) => !n.isRead);
  const read = notifications.filter((n) => n.isRead);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">
            Notifications
          </h1>
          <p className="text-text-secondary text-sm">
            {unread.length} unread notification{unread.length !== 1 ? "s" : ""}
          </p>
        </div>
        {unread.length > 0 && (
          <Button
            variant="secondary"
            size="sm"
            className="gap-1"
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending}
          >
            <Check size={14} />
            {markAllRead.isPending ? "Marking..." : "Mark all read"}
          </Button>
        )}
      </div>

      {/* Unread */}
      {unread.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-3">
            New
          </h2>
          <div className="space-y-2">
            {unread.map((notif) => {
              const Icon = iconMap[notif.type as keyof typeof iconMap] || Bell;
              return (
                <div key={notif.id} onClick={() => handleNotifClick(notif)}>
                  <Card
                    className="flex items-start gap-4 bg-brand/5 border border-brand/20 cursor-pointer overflow-hidden p-4 relative hover:bg-brand/10 transition-colors"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${colorMap[notif.type as keyof typeof colorMap] || "bg-gray-100 text-gray-500"}`}
                    >
                      <Icon size={18} />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-text-primary">{notif.message}</p>
                      <p className="text-xs text-text-secondary mt-1">
                        {formatDate(notif.createdAt)}
                      </p>
                    </div>
                    <div className="w-2 h-2 bg-primary rounded-full shrink-0 mt-2" />
                  </Card>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Read */}
      {read.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wide mb-3 mt-8">
            Earlier
          </h2>
          <div className="space-y-2">
            {read.map((notif) => {
              const Icon = iconMap[notif.type as keyof typeof iconMap] || Bell;
              return (
                <div key={notif.id} onClick={() => handleNotifClick(notif)}><Card className="flex items-start gap-4 cursor-pointer hover:bg-bg-main transition-colors">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${colorMap[notif.type as keyof typeof colorMap] || "bg-gray-100 text-gray-500"}`}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 opacity-70">
                    <p className="text-sm text-text-secondary">{notif.message}</p>
                    <p className="text-xs text-text-muted mt-1">
                      {formatDate(notif.createdAt)}
                    </p>
                  </div>
                </Card></div>
              );
            })}
          </div>
        </div>
      )}

      {notifications.length === 0 && (
        <Card className="text-center py-16">
          <Bell size={40} className="mx-auto text-text-muted mb-4" />
          <h3 className="text-lg font-semibold text-text-primary mb-2">
            No notifications yet
          </h3>
          <p className="text-text-secondary">
            You&apos;ll receive notifications for booking requests, confirmations, and status changes.
          </p>
        </Card>
      )}
    </div>
  );
}
