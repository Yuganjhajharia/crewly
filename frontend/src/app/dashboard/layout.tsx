"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/store/AuthContext";
import { trpc } from "@/lib/trpc/client";
import { NotificationTicker } from "@/components/ui/notification-ticker";
import { OnboardingWizard } from "@/components/modals/OnboardingWizard";
import { SharedProviders } from "@/components/providers/SharedProviders";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Inbox,
  Briefcase,
  DollarSign,
  Search,
  FileText,
  FolderOpen,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  ToggleLeft,
  ToggleRight,
  ChevronRight,
  ChevronLeft,
  FilePlus,
  Compass
} from "lucide-react";

const vendorNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/bench", label: "My Bench", icon: Users },
  { href: "/dashboard/add-contractor", label: "Add Resource", icon: UserPlus },

  { href: "/dashboard/requests", label: "Incoming Requests", icon: Inbox },
  { href: "/dashboard/opportunities", label: "Job Board", icon: Compass },
  { href: "/dashboard/assignments", label: "Active Assignments", icon: Briefcase },
  { href: "/dashboard/earnings", label: "Earnings", icon: DollarSign },
];

const clientNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/browse", label: "Browse Resources", icon: Search },
  { href: "/dashboard/post-requirement", label: "Post Requirement", icon: FilePlus },
  { href: "/dashboard/my-requirements", label: "My Job Postings", icon: Briefcase },
  { href: "/dashboard/my-requests", label: "My Requests", icon: FileText },
  { href: "/dashboard/projects", label: "Active Projects", icon: FolderOpen },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SharedProviders>
      <DashboardInner>{children}</DashboardInner>
    </SharedProviders>
  );
}

function DashboardInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, activeRole, setActiveRole, logout, isLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Global auth guard — redirect unauthenticated users to login
  useEffect(() => {
    if (!isLoading && !user && !isLoggingOut) {
      router.push("/login");
    }
  }, [isLoading, user, router, isLoggingOut]);

  // Hook must be called unconditionally (before any early return) per Rules of Hooks
  const { data: notifications = [] } = trpc.notifications.getMine.useQuery(undefined, {
    enabled: !!user,
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // Show a loading state while auth is being determined
  if (isLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-bg-main">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-text-secondary font-medium">Loading...</span>
        </div>
      </div>
    );
  }

  const navItems = activeRole === "vendor" ? vendorNav : clientNav;
    const handleRoleSwitch = (role: "vendor" | "client") => {
      if (role !== activeRole) {
        setActiveRole(role);
        // Force redirect to dashboard home when switching roles
        // to prevent being stuck on a vendor-only / client-only page route
        router.push("/dashboard");
      }
    };
  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setIsLoggingOut(true);
    logout();
    router.push("/");
  };

  // Get display name and initials from the real user
  const displayName = user ? `${user.firstName} ${user.lastName}` : "User";
  const companyName = user?.companyName || "Company";
  const initials = user ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase() : "U";
  const showRoleToggle = user?.role === "both";

  return (
    <div className="flex h-screen bg-bg-main overflow-hidden w-full">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:relative z-40 h-full bg-white border-r border-border flex flex-col transition-all duration-300 shrink-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          isCollapsed ? "w-[80px]" : "w-[240px]"
        )}
      >
        {/* Collapse Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex absolute -right-3 top-8 w-6 h-6 bg-white border border-border rounded-full items-center justify-center text-text-secondary hover:text-text-primary shadow-sm z-50 transition-colors"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {/* Logo */}
        <div className={cn("h-[72px] flex items-center border-b border-border transition-all", isCollapsed ? "justify-center px-0" : "justify-between px-5")}>
          <div className="flex items-center gap-2 overflow-hidden cursor-default select-none">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shrink-0">
              <span className="text-white font-bold text-sm">C</span>
            </div>
            {!isCollapsed && (
              <span className="text-lg font-semibold text-text-primary whitespace-nowrap overflow-hidden text-ellipsis">Crewly</span>
            )}
          </div>
          {!isCollapsed && (
            <button
              className="lg:hidden text-text-secondary hover:text-text-primary shrink-0"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Role Toggle */}
        <div className={cn("hidden lg:block py-4 border-b border-border transition-all", isCollapsed ? "px-2" : "px-4")}>
          {showRoleToggle ? (
            <div className={cn("bg-bg-main rounded-xl p-1", isCollapsed ? "flex flex-col gap-1 items-center" : "flex items-center gap-2")}>
              <button
                onClick={() => handleRoleSwitch("vendor")}
                title={isCollapsed ? "Vendor" : undefined}
                className={cn(
                  "transition-all font-medium rounded-lg",
                  isCollapsed ? "p-2 w-full flex justify-center text-xs" : "flex-1 py-2 text-xs",
                  activeRole === "vendor"
                    ? "bg-white text-text-primary shadow-sm"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                {isCollapsed ? "V" : "Vendor"}
              </button>
              <button
                onClick={() => handleRoleSwitch("client")}
                title={isCollapsed ? "Client" : undefined}
                className={cn(
                  "transition-all font-medium rounded-lg",
                  isCollapsed ? "p-2 w-full flex justify-center text-xs" : "flex-1 py-2 text-xs",
                  activeRole === "client"
                    ? "bg-white text-text-primary shadow-sm"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                {isCollapsed ? "C" : "Client"}
              </button>
            </div>
          ) : (
            <div className={cn("text-xs font-medium text-text-secondary capitalize transition-all", isCollapsed ? "text-center px-1 py-1.5" : "px-1 py-1.5")}>
              {isCollapsed ? (activeRole === "client" ? "C" : "V") : `${user?.role || "vendor"} Account`}
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className={cn("flex-1 py-4 space-y-1 overflow-y-auto transition-all", isCollapsed ? "px-2" : "px-3")}>
          {navItems.map((item) => {
            // Dashboard should only be active on exact match, otherwise check if pathname starts with the item's href
            // Added check for sub-routes like resource profiles mapping back to their parent flows
            const isActive = item.href === '/dashboard' 
              ? pathname === '/dashboard' 
              : pathname.startsWith(item.href) || 
                (item.href === "/dashboard/browse" && pathname.startsWith("/dashboard/contractors") && activeRole === "client") ||
                (item.href === "/dashboard/bench" && pathname.startsWith("/dashboard/contractors") && activeRole === "vendor") ||
                (item.href === "/dashboard/projects" && pathname.startsWith("/dashboard/projects")) ||
                (item.href === "/dashboard/my-requests" && pathname.startsWith("/dashboard/requests"));

            return (
              <Link
                key={item.href}
                href={item.href}
                title={isCollapsed ? item.label : undefined}
                className={cn(
                  "flex items-center rounded-xl text-sm font-medium transition-colors cursor-pointer",
                  isCollapsed ? "justify-center p-3" : "gap-3 px-3 py-2.5",
                  isActive
                    ? "bg-primary text-white"
                    : "text-text-secondary hover:bg-bg-main hover:text-text-primary"
                )}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon size={18} className="shrink-0" />
                {!isCollapsed && <span className="whitespace-nowrap overflow-hidden text-ellipsis">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

      </aside>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-md transition-all animate-in fade-in duration-200" onClick={() => setShowLogoutConfirm(false)}>
          <div className="bg-white rounded-[24px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] max-w-[400px] w-full p-8 animate-in zoom-in-95 duration-300" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-center w-16 h-16 bg-red-50 text-red-500 rounded-full mx-auto mb-6">
              <LogOut size={28} strokeWidth={2.5} />
            </div>
            <h3 className="text-xl font-bold text-text-primary text-center mb-2 tracking-tight">Sign Out</h3>
            <p className="text-[15px] text-text-secondary text-center mb-8 leading-relaxed">Are you sure you want to sign out of your dashboard? You will need to sign back in to access your jobs.</p>
            <div className="flex flex-col-reverse sm:flex-row gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-5 py-3 rounded-xl border-2 border-border text-sm font-bold text-text-primary hover:bg-bg-main hover:border-border/80 transition-all focus:ring-4 focus:ring-black/5"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="flex-1 px-5 py-3 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary-hover shadow-lg hover:shadow-xl transition-all focus:ring-4 focus:ring-primary/20"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden w-full relative min-w-0">
        {/* Top Bar */}
        <header className="shrink-0 z-[60] h-[72px] bg-white border-b border-border flex items-center justify-between px-4 md:px-6 relative shadow-sm">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 text-text-secondary hover:text-text-primary"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>
            <div>
              <h2 className="text-lg font-semibold text-text-primary">
                {activeRole === "vendor" ? "Vendor" : "Client"} Dashboard
              </h2>
              <p className="text-xs text-text-secondary">
                Welcome back, {displayName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 relative">
            <Link href="/dashboard/notifications" className="relative p-2 text-text-secondary hover:text-text-primary rounded-lg hover:bg-bg-main transition-colors">
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
              )}
            </Link>

            <button
              className="flex items-center gap-2 hover:bg-bg-main p-1.5 rounded-full pr-3 transition-colors"
              onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
            >
              <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-semibold">{initials}</span>
              </div>
              <ChevronRight size={16} className={cn("text-text-secondary transition-transform duration-200", isProfileDropdownOpen && "rotate-90")} />
            </button>

            {/* Profile Dropdown */}
            {isProfileDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsProfileDropdownOpen(false)} />
                <div className="absolute right-0 top-[calc(100%+12px)] w-60 bg-white border border-border shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] rounded-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="p-4 border-b border-border bg-bg-main/30">
                    <p className="text-sm font-bold text-text-primary px-1 truncate">{displayName}</p>
                    <p className="text-xs text-text-secondary px-1 truncate mt-0.5">{user?.email}</p>
                  </div>
                  <div className="p-2 border-b border-border">
                    <Link
                      href="/dashboard/settings"
                      className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-text-primary hover:bg-bg-section/80 rounded-xl transition-colors cursor-pointer group"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <Settings size={18} className="text-text-secondary group-hover:text-text-primary transition-colors" />
                      Account Settings
                    </Link>
                  </div>
                  <div className="p-2">
                    <button
                      onClick={() => {
                        setIsProfileDropdownOpen(false);
                        handleLogout();
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 rounded-xl transition-colors cursor-pointer group"
                    >
                      <LogOut size={18} className="text-red-500 group-hover:text-red-600 transition-colors" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>
        <NotificationTicker />

        {/* Mobile Role Switcher - Sticky Top */}
        {showRoleToggle && (
          <div className="lg:hidden shrink-0 bg-white border-b border-border p-3 sticky top-0 z-[50] shadow-sm">
            <div className="bg-bg-main rounded-xl p-1 flex items-center gap-2">
              <button
                onClick={() => handleRoleSwitch("vendor")}
                className={cn(
                  "transition-all font-medium rounded-lg flex-1 py-1.5 text-[13px] sm:text-sm",
                  activeRole === "vendor"
                    ? "bg-white text-text-primary shadow-sm"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                Vendor
              </button>
              <button
                onClick={() => handleRoleSwitch("client")}
                className={cn(
                  "transition-all font-medium rounded-lg flex-1 py-1.5 text-[13px] sm:text-sm",
                  activeRole === "client"
                    ? "bg-white text-text-primary shadow-sm"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                Client
              </button>
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 custom-scrollbar w-full relative">
          <Suspense fallback={
            <div className="flex flex-col items-center justify-center min-h-[50vh]">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-primary/20 rounded-full"></div>
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
              </div>
              <p className="text-text-secondary font-medium mt-4 animate-pulse">Loading dashboard...</p>
            </div>
          }>
            {children}
          </Suspense>
        </main>
      </div>

      {/* Onboarding Wizard - Controls its own visibility based on user.onboardingCompleted */}
      <OnboardingWizard />
    </div>
  );
}
