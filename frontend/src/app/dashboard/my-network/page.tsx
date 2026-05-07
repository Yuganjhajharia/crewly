"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Building2,
  Search,
  X,
  Check,
  Loader2,
  UserPlus,
  Clock,
  Users,
  ShieldCheck,
  MapPin,
  Mail,
  SearchX,
  Link2Off,
  Briefcase,
  IndianRupee,
  ChevronRight,
  FileText,
} from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/AuthContext";
import { trpc } from "@/lib/trpc/client";

export default function MyNetworkPage() {
  const { activeRole } = useAuth();
  const isVendor = activeRole === "vendor";

  const [showAddModal, setShowAddModal] = useState(false);
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [selectedConnection, setSelectedConnection] = useState<typeof connections[0] | null>(null);
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const showToast = (text: string, type: "success" | "error") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Queries
  const connectionsQuery = trpc.connections.getMyConnections.useQuery();
  const pendingIncomingQuery = trpc.connections.getPendingRequests.useQuery(undefined, {
    enabled: !isVendor,
  });
  const pendingOutgoingQuery = trpc.connections.getMyPendingOutgoing.useQuery(undefined, {
    enabled: isVendor,
  });

  const utils = trpc.useUtils();
  const refreshAll = () => {
    utils.connections.getMyConnections.invalidate();
    utils.connections.getPendingRequests.invalidate();
    utils.connections.getMyPendingOutgoing.invalidate();
  };

  // Mutations
  const respond = trpc.connections.respond.useMutation({
    onSuccess: (_, vars) => {
      refreshAll();
      showToast(
        vars.action === "approved" ? "Connection approved" : "Request declined",
        "success"
      );
    },
    onError: (e) => showToast(e.message, "error"),
  });

  const cancelRequest = trpc.connections.cancelRequest.useMutation({
    onSuccess: () => {
      refreshAll();
      showToast("Request cancelled", "success");
    },
    onError: (e) => showToast(e.message, "error"),
  });

  const removeConnection = trpc.connections.removeConnection.useMutation({
    onMutate: (vars) => setRemovingId(vars.connectionId),
    onSettled: () => setRemovingId(null),
    onSuccess: () => {
      setSelectedConnection(null);
      refreshAll();
      showToast("Connection removed", "success");
    },
    onError: (e) => showToast(e.message, "error"),
  });

  const connections = connectionsQuery.data ?? [];
  const pendingIncoming = pendingIncomingQuery.data ?? [];
  const pendingOutgoing = pendingOutgoingQuery.data ?? [];

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-text-primary">My Network</h1>
          <p className="text-text-secondary text-sm">
            {isVendor
              ? "Build relationships with clients and reach out for new opportunities"
              : "Manage your trusted vendors and respond to connection requests"}
          </p>
        </div>
        <Button size="sm" className="gap-2" onClick={() => setShowAddModal(true)}>
          <UserPlus size={16} />
          {isVendor ? "Add Client" : "Add Vendor"}
        </Button>
      </div>

      {toast && (
        <div
          className={`p-3 rounded-md text-sm ${
            toast.type === "success"
              ? "bg-success-bg text-green-800"
              : "bg-error text-red-800"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Pending Section */}
      {isVendor ? (
        <PendingOutgoingSection
          requests={pendingOutgoing}
          isLoading={pendingOutgoingQuery.isLoading}
          onCancel={(id) => cancelRequest.mutate({ connectionId: id })}
          isCancelling={cancelRequest.isPending}
        />
      ) : (
        <PendingIncomingSection
          requests={pendingIncoming}
          isLoading={pendingIncomingQuery.isLoading}
          onRespond={(id, action) => respond.mutate({ connectionId: id, action })}
          isResponding={respond.isPending}
        />
      )}

      {/* Connections Section */}
      <Card>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-secondary/60 rounded-xl flex items-center justify-center shrink-0">
            <Users size={18} className="text-primary" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              {isVendor ? "Connected Clients" : "Connected Vendors"}
            </h3>
            <p className="text-xs text-text-secondary">
              {connections.length} {connections.length === 1 ? "connection" : "connections"}
            </p>
          </div>
        </div>

        {connectionsQuery.isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="animate-spin text-text-muted" size={20} />
          </div>
        ) : connections.length === 0 ? (
          <div className="text-center py-10">
            <div className="w-14 h-14 bg-bg-section rounded-full flex items-center justify-center mx-auto mb-3">
              <Building2 size={22} className="text-text-muted" />
            </div>
            <p className="text-sm font-medium text-text-primary mb-1">No connections yet</p>
            <p className="text-xs text-text-secondary">
              {isVendor
                ? "Send a request to a client by their GST number to get started"
                : "Add a vendor by their email or wait for incoming requests"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {connections.map((c) => {
              const name = c.otherCompanyName ?? "Unknown";
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedConnection(c)}
                  className="w-full text-left p-4 rounded-xl border border-border hover:border-primary/30 hover:shadow-sm transition-all group"
                >
                  <div className="flex items-start gap-3">
                    <CompanyAvatar name={name} size={42} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-text-primary truncate group-hover:text-primary transition-colors">{name}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-0.5">
                        {c.otherIndustry && (
                          <span className="text-xs text-text-secondary truncate">{c.otherIndustry}</span>
                        )}
                        {c.otherLocation && (
                          <span className="inline-flex items-center gap-1 text-xs text-text-muted truncate">
                            <MapPin size={10} />
                            {c.otherLocation}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                          {c.initiatedBy === (isVendor ? "vendor" : "client") ? "You connected" : "They connected"}
                        </span>
                        <span className="text-[10px] text-text-muted">
                          {format(new Date(c.createdAt), "MMM d, yyyy")}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {/* Connection Info Sheet */}
      <ConnectionInfoSheet
        connection={selectedConnection}
        isVendor={isVendor}
        onClose={() => setSelectedConnection(null)}
        onRemove={(id) => removeConnection.mutate({ connectionId: id })}
        isRemoving={removingId !== null}
      />

      {/* Add Modal */}
      {showAddModal &&
        (isVendor ? (
          <AddClientModal
            onClose={() => setShowAddModal(false)}
            onSuccess={() => {
              setShowAddModal(false);
              refreshAll();
              showToast("Connection request sent", "success");
            }}
            onError={(msg) => showToast(msg, "error")}
          />
        ) : (
          <AddVendorModal
            onClose={() => setShowAddModal(false)}
            onSuccess={() => {
              setShowAddModal(false);
              refreshAll();
              showToast("Vendor added to your network", "success");
            }}
            onError={(msg) => showToast(msg, "error")}
          />
        ))}
    </div>
  );
}

/* -------------------- Pending Sections -------------------- */

function PendingIncomingSection({
  requests,
  isLoading,
  onRespond,
  isResponding,
}: {
  requests: any[];
  isLoading: boolean;
  onRespond: (id: number, action: "approved" | "rejected") => void;
  isResponding: boolean;
}) {
  if (isLoading) return null;
  if (requests.length === 0) return null;

  return (
    <Card className="border border-amber-200">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
          <Clock size={18} className="text-amber-600" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-text-primary">
            Pending Requests ({requests.length})
          </h3>
          <p className="text-xs text-text-secondary">
            Vendors that want to connect with you
          </p>
        </div>
      </div>
      <div className="space-y-3">
        {requests.map((r) => (
          <div
            key={r.id}
            className="p-4 rounded-xl border border-border bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="w-10 h-10 bg-brand/30 rounded-xl flex items-center justify-center shrink-0">
                <Building2 size={18} className="text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-text-primary truncate">
                  {r.vendorCompany}
                </p>
                <p className="text-xs text-text-secondary truncate">
                  {r.vendorIndustry || "—"}
                  {r.vendorLocation ? ` · ${r.vendorLocation}` : ""}
                </p>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button
                size="sm"
                variant="secondary"
                className="gap-1.5"
                onClick={() => onRespond(r.id, "rejected")}
                disabled={isResponding}
              >
                <X size={14} />
                Decline
              </Button>
              <Button
                size="sm"
                className="gap-1.5"
                onClick={() => onRespond(r.id, "approved")}
                disabled={isResponding}
              >
                <Check size={14} />
                Approve
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function PendingOutgoingSection({
  requests,
  isLoading,
  onCancel,
  isCancelling,
}: {
  requests: any[];
  isLoading: boolean;
  onCancel: (id: number) => void;
  isCancelling: boolean;
}) {
  if (isLoading) return null;
  if (requests.length === 0) return null;

  return (
    <Card className="border border-amber-200">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center shrink-0">
          <Clock size={18} className="text-amber-600" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-text-primary">
            Awaiting Approval ({requests.length})
          </h3>
          <p className="text-xs text-text-secondary">
            Requests you've sent to clients
          </p>
        </div>
      </div>
      <div className="space-y-3">
        {requests.map((r) => (
          <div
            key={r.id}
            className="p-4 rounded-xl border border-border bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className="w-10 h-10 bg-brand/30 rounded-xl flex items-center justify-center shrink-0">
                <Building2 size={18} className="text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-text-primary truncate">
                  {r.clientCompany}
                </p>
                <p className="text-xs text-text-secondary truncate">
                  {r.clientIndustry || "—"}
                  {r.clientLocation ? ` · ${r.clientLocation}` : ""}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="secondary"
              className="gap-1.5"
              onClick={() => onCancel(r.id)}
              disabled={isCancelling}
            >
              <X size={14} />
              Cancel
            </Button>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* -------------------- Modals -------------------- */

type SearchMatch = {
  id: number;
  companyName: string;
  industry: string | null;
  location: string | null;
  email: string;
  gstNumber: string | null;
  existingStatus: string | null;
};

function useDebounced(value: string, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

const AVATAR_GRADIENTS = [
  "from-indigo-400 to-purple-500",
  "from-emerald-400 to-teal-500",
  "from-amber-400 to-orange-500",
  "from-rose-400 to-pink-500",
  "from-sky-400 to-blue-500",
  "from-violet-400 to-fuchsia-500",
];

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getGradient(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

function CompanyAvatar({ name, size = 44 }: { name: string; size?: number }) {
  const gradient = getGradient(name);
  return (
    <div
      className={`rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shrink-0 shadow-sm`}
      style={{ width: size, height: size }}
    >
      <span className="text-white font-bold text-[13px] tracking-wide">
        {getInitials(name)}
      </span>
    </div>
  );
}

function SearchField({
  query,
  setQuery,
  isFetching,
  placeholder,
}: {
  query: string;
  setQuery: (v: string) => void;
  isFetching: boolean;
  placeholder: string;
}) {
  return (
    <div className="relative">
      <Search
        size={16}
        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
      />
      <input
        type="text"
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="w-full h-12 rounded-xl border border-border bg-white pl-10 pr-10 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
      />
      <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center">
        {isFetching ? (
          <Loader2 size={14} className="animate-spin text-text-muted" />
        ) : query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="text-text-muted hover:text-text-primary transition-colors"
            aria-label="Clear"
          >
            <X size={16} />
          </button>
        ) : null}
      </div>
    </div>
  );
}

function EmptyState({ query, label }: { query: string; label: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="w-12 h-12 rounded-full bg-bg-section flex items-center justify-center mb-3">
        <SearchX size={20} className="text-text-muted" />
      </div>
      <p className="text-sm font-semibold text-text-primary">No {label} found</p>
      <p className="text-xs text-text-secondary mt-0.5">
        Nothing matches "{query}"
      </p>
    </div>
  );
}

function HintState({ icon: Icon, message }: { icon: React.ElementType; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="w-12 h-12 rounded-full bg-bg-section flex items-center justify-center mb-3">
        <Icon size={20} className="text-text-muted" />
      </div>
      <p className="text-sm text-text-secondary max-w-[280px]">{message}</p>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, { bg: string; text: string; label: string }> = {
    approved: {
      bg: "bg-emerald-50 border-emerald-100",
      text: "text-emerald-700",
      label: "Connected",
    },
    pending: {
      bg: "bg-amber-50 border-amber-100",
      text: "text-amber-700",
      label: "Pending",
    },
    rejected: {
      bg: "bg-bg-section border-border",
      text: "text-text-secondary",
      label: "Previously declined",
    },
  };
  const cfg = map[status];
  if (!cfg) return null;
  return (
    <span
      className={`inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.text}`}
    >
      {cfg.label}
    </span>
  );
}

function AddClientModal({
  onClose,
  onSuccess,
  onError,
}: {
  onClose: () => void;
  onSuccess: () => void;
  onError: (msg: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [submittingId, setSubmittingId] = useState<number | null>(null);
  const debouncedQuery = useDebounced(query.trim(), 300);
  const enabled = debouncedQuery.length >= 2;

  const searchQuery = trpc.connections.searchClients.useQuery(
    { query: debouncedQuery },
    { enabled, retry: false, keepPreviousData: false } as any
  );

  const sendRequest = trpc.connections.sendRequest.useMutation({
    onMutate: (vars) => setSubmittingId(vars.clientId),
    onSettled: () => setSubmittingId(null),
    onSuccess,
    onError: (e) => onError(e.message),
  });

  const results = enabled && !searchQuery.isError ? searchQuery.data ?? [] : [];
  const showEmpty =
    enabled && !searchQuery.isFetching && !searchQuery.isError && results.length === 0;

  return (
    <ModalShell title="Add Client" subtitle="Find a client by company name or email" onClose={onClose}>
      <SearchField
        query={query}
        setQuery={setQuery}
        isFetching={searchQuery.isFetching}
        placeholder="Search by company name or email..."
      />

      <div className="mt-4">
        {searchQuery.isError && (
          <div className="p-3 rounded-md text-sm bg-red-50 text-red-700 border border-red-100">
            {searchQuery.error.message}
          </div>
        )}

        {!enabled && !searchQuery.isError && (
          <HintState
            icon={Search}
            message="Start typing a company name or email to find clients to connect with"
          />
        )}

        {showEmpty && <EmptyState query={debouncedQuery} label="clients" />}

        {results.length > 0 && (
          <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1 -mr-1">
            {results.map((r) => (
              <ResultRow
                key={r.id}
                match={r as SearchMatch}
                showGST
                actionLabel="Send Request"
                disabled={
                  submittingId !== null ||
                  r.existingStatus === "approved" ||
                  r.existingStatus === "pending"
                }
                isSubmitting={submittingId === r.id}
                onAction={() => sendRequest.mutate({ clientId: r.id })}
              />
            ))}
          </div>
        )}
      </div>
    </ModalShell>
  );
}

function AddVendorModal({
  onClose,
  onSuccess,
  onError,
}: {
  onClose: () => void;
  onSuccess: () => void;
  onError: (msg: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [submittingId, setSubmittingId] = useState<number | null>(null);
  const debouncedQuery = useDebounced(query.trim(), 300);
  const enabled = debouncedQuery.length >= 2;

  const searchQuery = trpc.connections.searchVendors.useQuery(
    { query: debouncedQuery },
    { enabled, retry: false, keepPreviousData: false } as any
  );

  const addVendor = trpc.connections.addVendor.useMutation({
    onMutate: (vars) => setSubmittingId(vars.vendorId),
    onSettled: () => setSubmittingId(null),
    onSuccess,
    onError: (e) => onError(e.message),
  });

  const results = enabled && !searchQuery.isError ? searchQuery.data ?? [] : [];
  const showEmpty =
    enabled && !searchQuery.isFetching && !searchQuery.isError && results.length === 0;

  return (
    <ModalShell title="Add Vendor" subtitle="Find a vendor by company name or email" onClose={onClose}>
      <SearchField
        query={query}
        setQuery={setQuery}
        isFetching={searchQuery.isFetching}
        placeholder="Search by company name or email..."
      />

      <div className="mt-4">
        {searchQuery.isError && (
          <div className="p-3 rounded-md text-sm bg-red-50 text-red-700 border border-red-100">
            {searchQuery.error.message}
          </div>
        )}

        {!enabled && !searchQuery.isError && (
          <HintState
            icon={Search}
            message="Start typing a company name or email to find vendors. Adding them connects instantly."
          />
        )}

        {showEmpty && <EmptyState query={debouncedQuery} label="vendors" />}

        {results.length > 0 && (
          <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1 -mr-1">
            {results.map((r) => (
              <ResultRow
                key={r.id}
                match={r as SearchMatch}
                actionLabel="Add"
                disabled={submittingId !== null || r.existingStatus === "approved"}
                isSubmitting={submittingId === r.id}
                onAction={() => addVendor.mutate({ vendorId: r.id })}
              />
            ))}
          </div>
        )}
      </div>
    </ModalShell>
  );
}

function ResultRow({
  match,
  showGST = false,
  actionLabel,
  disabled,
  isSubmitting,
  onAction,
}: {
  match: SearchMatch;
  showGST?: boolean;
  actionLabel: string;
  disabled: boolean;
  isSubmitting: boolean;
  onAction: () => void;
}) {
  const status = match.existingStatus;
  return (
    <div className="group flex items-center gap-3 p-3 rounded-2xl border border-border bg-white hover:border-primary/40 hover:shadow-[0_4px_20px_-8px_rgba(0,0,0,0.08)] transition-all">
      <CompanyAvatar name={match.companyName} />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-semibold text-text-primary truncate">
            {match.companyName}
          </p>
          {status && <StatusPill status={status} />}
        </div>

        <div className="flex items-center gap-3 mt-0.5 text-xs text-text-secondary flex-wrap">
          {match.industry && <span className="truncate">{match.industry}</span>}
          {match.location && (
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin size={11} className="text-text-muted" />
              {match.location}
            </span>
          )}
          <span className="inline-flex items-center gap-1 truncate text-text-muted">
            <Mail size={11} />
            {match.email}
          </span>
        </div>

        {showGST &&
          (match.gstNumber ? (
            <div className="inline-flex items-center gap-1.5 mt-1.5 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-100">
              <ShieldCheck size={11} className="text-emerald-600" />
              <span className="text-[10px] font-bold text-emerald-700 tracking-wide">
                GST · {match.gstNumber}
              </span>
            </div>
          ) : (
            <p className="text-[10px] text-text-muted italic mt-1.5">
              GST not provided
            </p>
          ))}
      </div>

      <Button
        size="sm"
        className="gap-1.5 shrink-0"
        disabled={disabled}
        onClick={onAction}
      >
        {isSubmitting ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <UserPlus size={14} />
        )}
        {actionLabel}
      </Button>
    </div>
  );
}

function ConnectionInfoSheet({
  connection,
  isVendor,
  onClose,
  onRemove,
  isRemoving,
}: {
  connection: { id: number; vendorId: number; clientId: number; otherCompanyName: string | null; otherIndustry: string | null; otherLocation: string | null; otherRole: string | null; otherEmail: string | null; otherGST: string | null; initiatedBy: string; createdAt: Date | string; } | null;
  isVendor: boolean;
  onClose: () => void;
  onRemove: (id: number) => void;
  isRemoving: boolean;
}) {
  const open = connection !== null;
  const router = useRouter();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    if (open) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  const name = connection?.otherCompanyName ?? "Unknown";

  // Vendor viewing a client → fetch their open requirements
  const requirementsQuery = trpc.requirements.getAll.useQuery(undefined, {
    enabled: open && isVendor,
  });
  const theirRequirements = (requirementsQuery.data ?? [])
    .filter((r) => r.clientId === connection?.clientId && r.status === "open")
    .slice(0, 3);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/40 z-[90] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />
      {/* Sheet */}
      <div
        className={`fixed inset-y-0 right-0 w-full max-w-sm bg-white shadow-2xl z-[100] flex flex-col transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <p className="text-sm font-semibold text-text-primary">Connection Details</p>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-main transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {connection && (
          <>
            {/* Body */}
            <div className="flex-1 overflow-y-auto">
              {/* Hero section */}
              <div className="flex flex-col items-center text-center gap-2 px-5 py-6 bg-bg-section border-b border-border">
                <CompanyAvatar name={name} size={72} />
                <div>
                  <h2 className="text-xl font-bold text-text-primary mt-1">{name}</h2>
                  {connection.otherRole && (
                    <span className="inline-flex items-center mt-1.5 text-[11px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-white text-primary border border-primary/20">
                      {connection.otherRole === "both" ? "Client & Vendor" : connection.otherRole}
                    </span>
                  )}
                </div>
                {/* Connected meta */}
                <p className="text-xs text-text-muted mt-1">
                  Connected {format(new Date(connection.createdAt), "MMM d, yyyy")} ·{" "}
                  {connection.initiatedBy === (isVendor ? "vendor" : "client") ? "you connected" : "they connected"}
                </p>
              </div>

              <div className="px-5 py-5 space-y-5">
                {/* Info rows */}
                <div className="space-y-2">
                  {connection.otherIndustry && (
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-bg-section">
                      <Building2 size={15} className="text-text-muted shrink-0" />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Industry</p>
                        <p className="text-sm text-text-primary font-medium">{connection.otherIndustry}</p>
                      </div>
                    </div>
                  )}
                  {connection.otherLocation && (
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-bg-section">
                      <MapPin size={15} className="text-text-muted shrink-0" />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Location</p>
                        <p className="text-sm text-text-primary font-medium">{connection.otherLocation}</p>
                      </div>
                    </div>
                  )}
                  {connection.otherEmail && (
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-bg-section">
                      <Mail size={15} className="text-text-muted shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Email</p>
                        <p className="text-sm text-text-primary font-medium truncate">{connection.otherEmail}</p>
                      </div>
                    </div>
                  )}
                  {connection.otherGST && (
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                      <ShieldCheck size={15} className="text-emerald-600 shrink-0" />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">GST Verified</p>
                        <p className="text-sm text-emerald-800 font-bold tracking-wider">{connection.otherGST}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* VENDOR VIEW: Their open requirements */}
                {isVendor && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-bold uppercase tracking-widest text-text-secondary">
                        Their Open Requirements
                      </p>
                      <Link
                        href="/dashboard/opportunities"
                        onClick={onClose}
                        className="text-xs text-primary font-semibold hover:underline flex items-center gap-0.5"
                      >
                        See all <ChevronRight size={13} />
                      </Link>
                    </div>
                    {requirementsQuery.isLoading ? (
                      <div className="flex items-center justify-center py-6">
                        <Loader2 size={18} className="animate-spin text-text-muted" />
                      </div>
                    ) : theirRequirements.length === 0 ? (
                      <div className="text-center py-6 rounded-xl bg-bg-section border border-border border-dashed">
                        <FileText size={20} className="text-text-muted mx-auto mb-2" />
                        <p className="text-xs text-text-muted">No open requirements right now</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {theirRequirements.map((req) => (
                          <button
                            key={req.id}
                            onClick={() => { onClose(); router.push("/dashboard/opportunities"); }}
                            className="w-full text-left p-3 rounded-xl border border-border hover:border-primary/30 hover:bg-primary/[0.02] transition-all group"
                          >
                            <p className="text-sm font-semibold text-text-primary group-hover:text-primary transition-colors truncate">{req.title}</p>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              {req.maxBudget && (
                                <span className="inline-flex items-center gap-0.5 text-xs text-emerald-700 font-medium">
                                  <IndianRupee size={11} />
                                  {req.maxBudget.toLocaleString()}/{req.budgetRateType}
                                </span>
                              )}
                              {(req.skillsRequired ?? []).slice(0, 2).map((s) => (
                                <span key={s} className="text-[10px] bg-bg-section text-text-secondary px-1.5 py-0.5 rounded font-medium">{s}</span>
                              ))}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* CLIENT VIEW: Quick actions for vendor */}
                {!isVendor && (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-text-secondary mb-2">Quick Actions</p>
                    <div className="space-y-2">
                      <Link
                        href="/dashboard/post-requirement"
                        onClick={onClose}
                        className="flex items-center gap-3 p-3 rounded-xl border border-border hover:border-primary/30 hover:bg-primary/[0.02] transition-all group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <Briefcase size={15} className="text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-text-primary group-hover:text-primary transition-colors">Post a Requirement</p>
                          <p className="text-xs text-text-muted">Target this vendor with a new posting</p>
                        </div>
                        <ChevronRight size={15} className="text-text-muted group-hover:text-primary transition-colors" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-border shrink-0">
              <button
                onClick={() => onRemove(connection.id)}
                disabled={isRemoving}
                className="w-full flex items-center justify-center gap-2 h-10 rounded-xl border border-red-200 bg-red-50 text-red-600 text-sm font-semibold hover:bg-red-100 hover:border-red-300 transition-colors disabled:opacity-50"
              >
                {isRemoving ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Link2Off size={15} />
                )}
                Remove Connection
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}

function ModalShell({
  title,
  subtitle,
  children,
  onClose,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-[24px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] max-w-[560px] w-full p-6 animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-5 gap-4">
          <div>
            <h3 className="text-lg font-bold text-text-primary">{title}</h3>
            {subtitle && (
              <p className="text-xs text-text-secondary mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-text-secondary hover:text-text-primary p-1 rounded-lg hover:bg-bg-main transition-colors shrink-0"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
