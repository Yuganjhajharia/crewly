"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Save, User, Building2, Bell, Shield, Loader2 } from "lucide-react";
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

  const [message, setMessage] = useState<{ text: string, type: "success" | "error" } | null>(null);

  const updateProfileMutation = trpc.users.updateProfile.useMutation({
    onSuccess: (data) => {
      // Cast the returned data to matches the User type properly, including the new optional fields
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

  const handleProfileSave = () => {
    updateProfileMutation.mutate({ ...profileForm });
  };

  const handleCompanySave = () => {
    updateProfileMutation.mutate({ ...companyForm });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold text-text-primary">Settings</h1>
        <p className="text-text-secondary text-sm">
          Manage your account and company settings
        </p>
      </div>

      {message && (
        <div className={`p-3 rounded-md text-sm ${message.type === 'success' ? 'bg-success-bg text-green-800' : 'bg-error text-red-800'}`}>
          {message.text}
        </div>
      )}

      {/* Profile */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-secondary/60 rounded-xl flex items-center justify-center shrink-0">
            <User size={18} className="text-primary" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Personal Information
            </h3>
            <p className="text-xs text-text-secondary">
              Update your personal details
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={profileForm.firstName}
              onChange={(e) => setProfileForm(prev => ({ ...prev, firstName: e.target.value }))}
            />
            <Input
              label="Last Name"
              value={profileForm.lastName}
              onChange={(e) => setProfileForm(prev => ({ ...prev, lastName: e.target.value }))}
            />
          </div>
          <Input
            label="Email"
            type="email"
            value={profileForm.email}
            onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
          />
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1.5">Phone</label>
            <div className="flex">
              <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-border bg-bg-section text-sm text-text-secondary font-medium">
                +91
              </span>
              <input
                type="tel"
                className="flex-1 h-10 rounded-r-xl border border-border bg-white px-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                placeholder="98765 43210"
                value={profileForm.phone}
                onChange={(e) => {
                  // Only allow digits and spaces
                  const val = e.target.value.replace(/[^\d\s]/g, '');
                  setProfileForm(prev => ({ ...prev, phone: val }));
                }}
                maxLength={15}
              />
            </div>
            <p className="text-xs text-text-muted mt-1">Format: +91 XXXXX XXXXX</p>
          </div>
          <Button className="gap-2" onClick={handleProfileSave} disabled={updateProfileMutation.isPending}>
            {updateProfileMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            Save Changes
          </Button>
        </div>
      </Card>

      {/* Company */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-callout/30 rounded-xl flex items-center justify-center shrink-0">
            <Building2 size={18} className="text-primary" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Company Details
            </h3>
            <p className="text-xs text-text-secondary">
              Update your company information
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <Input
            label="Company Name"
            value={companyForm.companyName}
            onChange={(e) => setCompanyForm(prev => ({ ...prev, companyName: e.target.value }))}
          />
          <Input
            label="Industry"
            placeholder="Construction"
            value={companyForm.industry}
            onChange={(e) => setCompanyForm(prev => ({ ...prev, industry: e.target.value }))}
          />
          <Input
            label="Website"
            placeholder="https://yourcompany.com"
            value={companyForm.website}
            onChange={(e) => setCompanyForm(prev => ({ ...prev, website: e.target.value }))}
          />
          <Input
            label="Location"
            placeholder="Mumbai, India"
            value={companyForm.location}
            onChange={(e) => setCompanyForm(prev => ({ ...prev, location: e.target.value }))}
          />
          {showGST && (
            <div>
              <Input
                label="GST Number"
                placeholder="22AAAAA0000A1Z5"
                value={companyForm.gstNumber}
                onChange={(e) => setCompanyForm(prev => ({ ...prev, gstNumber: e.target.value.toUpperCase() }))}
                maxLength={15}
              />
              <p className="text-xs text-text-muted mt-1">
                Shown to vendors as a trust signal when they connect with you
              </p>
            </div>
          )}
          <Button className="gap-2" onClick={handleCompanySave} disabled={updateProfileMutation.isPending}>
            {updateProfileMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            Save Changes
          </Button>
        </div>
      </Card>

      {/* Notifications */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-brand/30 rounded-xl flex items-center justify-center shrink-0">
            <Bell size={18} className="text-primary" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Notification Preferences
            </h3>
            <p className="text-xs text-text-secondary">
              Choose what notifications you receive
            </p>
          </div>
        </div>
        <div className="space-y-4">
          {[
            { label: "New booking requests", checked: true },
            { label: "Booking confirmations", checked: true },
            { label: "Booking declines", checked: true },
            { label: "Status changes", checked: false },
            { label: "Marketing emails", checked: false },
          ].map((item) => (
            <label
              key={item.label}
              className="flex items-center justify-between py-2 cursor-pointer"
            >
              <span className="text-sm text-text-primary">{item.label}</span>
              <input
                type="checkbox"
                defaultChecked={item.checked}
                className="w-5 h-5 rounded border-border accent-primary cursor-pointer"
              />
            </label>
          ))}
        </div>
      </Card>

      {/* Security */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-error/30 rounded-xl flex items-center justify-center shrink-0">
            <Shield size={18} className="text-primary" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-text-primary">
              Security
            </h3>
            <p className="text-xs text-text-secondary">
              Manage your password and security settings
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <Input label="Current Password" type="password" />
          <Input label="New Password" type="password" />
          <Input label="Confirm New Password" type="password" />
          <Button className="gap-2">
            <Save size={14} />
            Update Password
          </Button>
        </div>
      </Card>
    </div>
  );
}
