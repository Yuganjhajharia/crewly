"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Save, User, Building2, Bell, Shield, Loader2, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/store/AuthContext";
import { trpc } from "@/lib/trpc/client";

export default function SettingsPage() {
  const { user, updateUser } = useAuth();

  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [companyForm, setCompanyForm] = useState({
    companyName: "",
    industry: "",
    website: "",
    location: "",
    gstNumber: "",
  });

  const showGST = user?.role === "client" || user?.role === "both";

  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  const updateProfileMutation = trpc.users.updateProfile.useMutation({
    onSuccess: (data) => {
      updateUser(data as any);
      setMessage({ text: "Settings saved successfully", type: "success" });
      setTimeout(() => setMessage(null), 3000);
    },
    onError: (error) => {
      setMessage({ text: error.message || "Failed to update profile", type: "error" });
      setTimeout(() => setMessage(null), 3000);
    },
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
      });
      setCompanyForm({
        companyName: user.companyName || "",
        industry: user.industry || "",
        website: user.website || "",
        location: user.location || "",
        gstNumber: user.gstNumber || "",
      });
    }
  }, [user]);

  const handleProfileSave = () => updateProfileMutation.mutate({ ...profileForm });
  const handleCompanySave = () => updateProfileMutation.mutate({ ...companyForm });

  const initials = user
    ? `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase()
    : "?";

  const roleLabel =
    user?.role === "both" ? "Vendor & Client" : user?.role === "vendor" ? "Vendor" : "Client";

  return (
    <div className="max-w-3xl space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center gap-5 pb-6 border-b border-border">
        <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shrink-0 shadow-sm">
          <span className="text-white text-xl font-bold tracking-tight">{initials}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-text-muted uppercase tracking-widest mb-0.5">Account</p>
          <h1 className="text-2xl font-semibold text-text-primary tracking-tight">
            {user?.firstName} {user?.lastName}
          </h1>
          <p className="text-sm text-text-secondary mt-0.5">
            {user?.companyName} &middot; <span className="capitalize">{roleLabel}</span>
          </p>
        </div>
        {message && (
          <div
            className={`flex items-center gap-2 text-sm px-4 py-2.5 rounded-xl border ${
              message.type === "success"
                ? "bg-secondary border-border text-text-primary"
                : "bg-error border-border text-text-primary"
            }`}
          >
            {message.type === "success" && <CheckCircle2 size={15} className="text-success shrink-0" />}
            {message.text}
          </div>
        )}
      </div>

      {/* Personal Information */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 bg-bg-section rounded-xl flex items-center justify-center shrink-0">
            <User size={16} className="text-text-secondary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">Personal Information</h3>
            <p className="text-xs text-text-muted">Your name and contact details</p>
          </div>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={profileForm.firstName}
              onChange={(e) => setProfileForm((p) => ({ ...p, firstName: e.target.value }))}
            />
            <Input
              label="Last Name"
              value={profileForm.lastName}
              onChange={(e) => setProfileForm((p) => ({ ...p, lastName: e.target.value }))}
            />
          </div>
          <Input
            label="Email Address"
            type="email"
            value={profileForm.email}
            onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
          />
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">Phone</label>
            <div className="flex">
              <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-border bg-bg-section text-sm text-text-secondary font-medium">
                +91
              </span>
              <input
                type="tel"
                className="flex-1 h-10 rounded-r-xl border border-border bg-white px-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                placeholder="98765 43210"
                value={profileForm.phone}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^\d\s]/g, "");
                  setProfileForm((p) => ({ ...p, phone: val }));
                }}
                maxLength={15}
              />
            </div>
            <p className="text-xs text-text-muted mt-1">Format: +91 XXXXX XXXXX</p>
          </div>
          <div className="pt-2">
            <Button className="gap-2" onClick={handleProfileSave} disabled={updateProfileMutation.isPending}>
              {updateProfileMutation.isPending ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Save size={14} />
              )}
              Save Changes
            </Button>
          </div>
        </div>
      </Card>

      {/* Company Details */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 bg-bg-section rounded-xl flex items-center justify-center shrink-0">
            <Building2 size={16} className="text-text-secondary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">Company Details</h3>
            <p className="text-xs text-text-muted">Your organisation and business info</p>
          </div>
        </div>
        <div className="space-y-4">
          <Input
            label="Company Name"
            value={companyForm.companyName}
            onChange={(e) => setCompanyForm((p) => ({ ...p, companyName: e.target.value }))}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Industry"
              placeholder="e.g. Construction, IT"
              value={companyForm.industry}
              onChange={(e) => setCompanyForm((p) => ({ ...p, industry: e.target.value }))}
            />
            <Input
              label="Location"
              placeholder="Mumbai, India"
              value={companyForm.location}
              onChange={(e) => setCompanyForm((p) => ({ ...p, location: e.target.value }))}
            />
          </div>
          <Input
            label="Website"
            placeholder="https://yourcompany.com"
            value={companyForm.website}
            onChange={(e) => setCompanyForm((p) => ({ ...p, website: e.target.value }))}
          />
          {showGST && (
            <div>
              <Input
                label="GST Number"
                placeholder="22AAAAA0000A1Z5"
                value={companyForm.gstNumber}
                onChange={(e) =>
                  setCompanyForm((p) => ({ ...p, gstNumber: e.target.value.toUpperCase() }))
                }
                maxLength={15}
              />
              <p className="text-xs text-text-muted mt-1">
                Shown to vendors as a trust signal when they connect with you
              </p>
            </div>
          )}
          <div className="pt-2">
            <Button className="gap-2" onClick={handleCompanySave} disabled={updateProfileMutation.isPending}>
              {updateProfileMutation.isPending ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Save size={14} />
              )}
              Save Changes
            </Button>
          </div>
        </div>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 bg-bg-section rounded-xl flex items-center justify-center shrink-0">
            <Bell size={16} className="text-text-secondary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">Notification Preferences</h3>
            <p className="text-xs text-text-muted">Choose what emails you receive</p>
          </div>
        </div>
        <div className="divide-y divide-border">
          {[
            { label: "New booking requests", desc: "When someone requests one of your contractors", checked: true },
            { label: "Booking confirmations", desc: "When a booking is accepted", checked: true },
            { label: "Booking declines", desc: "When a booking is declined", checked: true },
            { label: "Status changes", desc: "Contract extensions and completions", checked: false },
            { label: "Marketing emails", desc: "Product updates and announcements", checked: false },
          ].map((item) => (
            <label
              key={item.label}
              className="flex items-center justify-between py-3.5 cursor-pointer group"
            >
              <div>
                <p className="text-sm font-medium text-text-primary">{item.label}</p>
                <p className="text-xs text-text-muted">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                defaultChecked={item.checked}
                className="w-4 h-4 rounded border-border accent-primary cursor-pointer ml-4 shrink-0"
              />
            </label>
          ))}
        </div>
      </Card>

      {/* Security */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 bg-bg-section rounded-xl flex items-center justify-center shrink-0">
            <Shield size={16} className="text-text-secondary" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">Security</h3>
            <p className="text-xs text-text-muted">Update your password</p>
          </div>
        </div>
        <div className="space-y-4">
          <Input label="Current Password" type="password" placeholder="••••••••" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="New Password" type="password" placeholder="••••••••" />
            <Input label="Confirm New Password" type="password" placeholder="••••••••" />
          </div>
          <div className="pt-2">
            <Button className="gap-2">
              <Save size={14} />
              Update Password
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
