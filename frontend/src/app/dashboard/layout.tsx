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
import { Tooltip, TooltipProvider } from "@/components/ui/tooltip";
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
  ChevronRight,
  ChevronLeft,
  FilePlus,
  Compass,
  Network,
} from "lucide-react";

const vendorNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/bench", label: "My Bench", icon: Users },
  { href: "/dashboard/add-contractor", label: "Add Resource", icon: UserPlus },
  { href: "/dashboard/requests", label: "Incoming Requests", icon: Inbox, pendingKey: "vendor" },
  { href: "/dashboard/opportunities", label: "Job Board", icon: Compass },
  { href: "/dashboard/my-network", label: "My Network", icon: Network },
  { href: "/dashboard/assignments", label: "Active Assignments", icon: Briefcase },
  { href: "/dashboard/earnings", label: "Earnings", icon: DollarSign },
];

const clientNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/browse", label: "Browse Resources", icon: Search },
  { href: "/dashboard/post-requirement", label: "Post Requirement", icon: FilePlus },
  { href: "/dashboard/my-requirements", label: "My Job Postings", icon: Briefcase },
  { href: "/dashboard/my-requests", label: "My Requests", icon: FileText, pendingKey: "client" },
  { href: "/dashboard/my-network", label: "My Network", icon: Network, pendingKey: "networkClient" },
  { href: "/dashboard/projects", label: "Active Projects", icon: FolderOpen },
];

const vendorMobileNav = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/bench", label: "Bench", icon: Users },
  { href: "/dashboard/requests", label: "Requests", icon: Inbox, pendingKey: "vendor" },
  { href: "/dashboard/assignments", label: "Assigned", icon: Briefcase },
  { href: "/dashboard/earnings", label: "Earnings", icon: DollarSign },
];

const clientMobileNav = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/browse", label: "Browse", icon: Search },
  { href: "/dashboard/post-requirement", label: "Post", icon: FilePlus },
  { href: "/dashboard/my-requests", label: "Requests", icon: FileText, pendingKey: "client" },
  { href: "/dashboard/projects", label: "Projects", icon: FolderOpen },
];

const pageTitleMap: Record<string, string> = {
  "/dashboard/bench": "My Bench",
  "/dashboard/add-contractor": "Add Resource",
  "/dashboard/requests": "Incoming Requests",
  "/dashboard/opportunities": "Job Board",
  "/dashboard/assignments": "Active Assignments",
  "/dashboard/earnings": "Earnings",
  "/dashboard/browse": "Browse Resources",
  "/dashboard/post-requirement": "Post Requirement",
  "/dashboard/my-requirements": "My Job Postings",
  "/dashboard/my-requests": "My Requests",
  "/dashboard/projects": "Active Projects",
  "/dashboard/my-network": "My Network",
  "/dashboard/notifications": "Notifications",
  "/dashboard/settings": "Settings",
  "/dashboard/contractors": "Contractor Profile",
  "/dashboard/edit-contractor": "Edit Contractor",
  "/dashboard/book": "Book Resource",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SharedProviders>
      <TooltipProvider>
        <DashboardInner>{children}</DashboardInner>
      </TooltipProvider>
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

  useEffect(() => {
    if (!isLoading && !user && !isLoggingOut) {
      router.push("/login");
    }
  }, [isLoading, user, router, isLoggingOut]);

  const { data: notifications = [] } = trpc.notifications.getMine.useQuery(undefined, {
    enabled: !!user,
  });
  const { data: allBookings = [] } = trpc.bookings.getMine.useQuery(undefined, {
    enabled: !!user,
  });
  const { data: myContractors = [] } = trpc.contractors.getMine.useQuery(undefined, {
    enabled: !!user && activeRole === "vendor",
  });
  const { data: pendingConnectionRequests = [] } = trpc.connections.getPendingRequests.useQuery(
    undefined,
    { enabled: !!user && activeRole === "client" }
  );

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const vendorPendingCount =
    activeRole === "vendor"
      ? allBookings.filter(
          (b: any) =>
            myContractors.some((c: any) => c.id === b.contractorId) &&
            b.status === "pending"
        ).length
      : 0;

  const clientPendingCount =
    activeRole === "client"
      ? allBookings.filter((b: any) => b.clientId === user?.id && b.status === "pending")
          .length
      : 0;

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
  const mobileNavItems = activeRole === "vendor" ? vendorMobileNav : clientMobileNav;

  // Compute badge for a nav item
  const getBadge = (pendingKey?: string) => {
    if (!pendingKey) return 0;
    if (pendingKey === "vendor") return vendorPendingCount;
    if (pendingKey === "client") return clientPendingCount;
    if (pendingKey === "networkClient") return pendingConnectionRequests.length;
    return 0;
  };

  const handleRoleSwitch = (role: "vendor" | "client") => {
    if (role !== activeRole) {
      setActiveRole(role);
      router.push("/dashboard");
    }
  };

  const handleLogout = () => setShowLogoutConfirm(true);

  const confirmLogout = () => {
    setIsLoggingOut(true);
    logout();
    router.push("/");
  };

  const displayName = user ? `${user.firstName} ${user.lastName}` : "User";
  const companyName = user?.companyName || "Company";
  const initials = user
    ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
    : "U";
  const showRoleToggle = user?.role === "both";

  // Dynamic page title
  const getPageTitle = () => {
    if (pathname === "/dashboard")
      return activeRole === "vendor" ? "Vendor Dashboard" : "Client Dashboard";
    const match = Object.entries(pageTitleMap).find(([key]) =>
      pathname.startsWith(key)
    );
    return match ? match[1] : "Dashboard";
  };

  const isNavActive = (href: string) =>
    href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname.startsWith(href) ||
        (href === "/dashboard/browse" &&
          pathname.startsWith("/dashboard/contractors") &&
          activeRole === "client") ||
        (href === "/dashboard/bench" &&
          pathname.startsWith("/dashboard/contractors") &&
          activeRole === "vendor") ||
        (href === "/dashboard/my-requests" &&
          pathname.startsWith("/dashboard/requests") &&
          activeRole === "client");

  return (
    <div className="flex h-screen bg-bg-main overflow-hidden w-full">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:relative z-40 h-full bg-white border-r border-border flex flex-col transition-all duration-300 shrink-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          isCollapsed ? "w-[72px]" : "w-[240px]"
        )}
      >
        {/* Collapse toggle */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex absolute -right-3 top-8 w-6 h-6 bg-white border border-border rounded-full items-center justify-center text-text-secondary hover:text-text-primary shadow-sm z-50 transition-colors"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {/* Logo */}
        <div
          className={cn(
            "h-[72px] flex items-center border-b border-border transition-all",
            isCollapsed ? "justify-center px-0" : "justify-between px-5"
          )}
        >
          <div className="flex items-center gap-2 overflow-hidden cursor-default select-none">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shrink-0">
              <span className="text-brand font-bold text-sm">C</span>
            </div>
            {!isCollapsed && (
              <span className="text-lg font-semibold text-text-primary whitespace-nowrap">
                Crewly
              </span>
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
        <div
          className={cn(
            "hidden lg:block py-3 border-b border-border transition-all",
            isCollapsed ? "px-2" : "px-4"
          )}
        >
          {showRoleToggle ? (
            <div
              className={cn(
                "bg-bg-main rounded-xl p-1",
                isCollapsed
                  ? "flex flex-col gap-1 items-center"
                  : "flex items-center gap-2"
              )}
            >
              {(["vendor", "client"] as const).map((role) => (
                <button
                  key={role}
                  onClick={() => handleRoleSwitch(role)}
                  title={isCollapsed ? role : undefined}
                  className={cn(
                    "transition-all font-medium rounded-lg capitalize",
                    isCollapsed
                      ? "p-2 w-full flex justify-center text-xs"
                      : "flex-1 py-1.5 text-xs",
                    activeRole === role
                      ? "bg-brand text-text-primary shadow-sm font-bold"
                      : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  {isCollapsed ? role[0].toUpperCase() : role.charAt(0).toUpperCase() + role.slice(1)}
                </button>
              ))}
            </div>
          ) : (
            <div
              className={cn(
                "text-xs font-semibold text-text-secondary capitalize transition-all",
                isCollapsed ? "text-center px-1 py-1.5" : "px-1 py-1.5"
              )}
            >
              {isCollapsed
                ? activeRole === "client"
                  ? "C"
                  : "V"
                : `${user?.role || "vendor"} Account`}
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav
          className={cn(
            "flex-1 py-3 space-y-0.5 overflow-y-auto transition-all",
            isCollapsed ? "px-2" : "px-3"
          )}
        >
          {navItems.map((item) => {
            const isActive = isNavActive(item.href);
            const badge = getBadge((item as any).pendingKey);

            const linkEl = (
              <Link
                href={item.href}
                className={cn(
                  "flex items-center rounded-xl text-sm font-medium transition-all cursor-pointer relative",
                  isCollapsed ? "justify-center p-3" : "gap-3 px-3 py-2.5",
                  isActive
                    ? "bg-brand text-text-primary font-bold"
                    : "text-text-secondary hover:bg-bg-main hover:text-text-primary"
                )}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon size={18} className="shrink-0" />
                {!isCollapsed && (
                  <span className="flex-1 whitespace-nowrap overflow-hidden text-ellipsis">
                    {item.label}
                  </span>
                )}
                {badge > 0 && !isCollapsed && (
                  <span className="ml-auto bg-callout text-text-primary text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none">
                    {badge}
                  </span>
                )}
                {badge > 0 && isCollapsed && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-callout rounded-full border border-white" />
                )}
              </Link>
            );

            return isCollapsed ? (
              <Tooltip key={item.href} content={item.label} side="right">
                {linkEl}
              </Tooltip>
            ) : (
              <React.Fragment key={item.href}>{linkEl}</React.Fragment>
            );
          })}
        </nav>

      </aside>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div
          className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setShowLogoutConfirm(false)}
        >
          <div
            className="bg-white rounded-[24px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] max-w-[400px] w-full p-8 animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-center w-16 h-16 bg-red-50 text-red-500 rounded-full mx-auto mb-6">
              <LogOut size={28} strokeWidth={2.5} />
            </div>
            <h3 className="text-xl font-bold text-text-primary text-center mb-2 tracking-tight">
              Sign Out
            </h3>
            <p className="text-[15px] text-text-secondary text-center mb-8 leading-relaxed">
              Are you sure you want to sign out of your dashboard?
            </p>
            <div className="flex flex-col-reverse sm:flex-row gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-5 py-3 rounded-xl border-2 border-border text-sm font-bold text-text-primary hover:bg-bg-main transition-all"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="flex-1 px-5 py-3 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary-hover shadow-lg transition-all"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile overlay */}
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
              <h2 className="text-lg font-semibold text-text-primary">{getPageTitle()}</h2>
              <p className="text-xs text-text-secondary">Welcome back, {displayName}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 relative">
            <Link
              href="/dashboard/notifications"
              className="relative p-2 text-text-secondary hover:text-text-primary rounded-lg hover:bg-bg-main transition-colors"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-callout rounded-full border-2 border-white" />
              )}
            </Link>

            <button
              className="flex items-center gap-2 hover:bg-bg-main p-1.5 rounded-full pr-3 transition-colors"
              onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
            >
              <div className="w-9 h-9 bg-brand rounded-full flex items-center justify-center">
                <span className="text-text-primary text-sm font-bold">{initials}</span>
              </div>
              <ChevronRight
                size={16}
                className={cn(
                  "text-text-secondary transition-transform duration-200",
                  isProfileDropdownOpen && "rotate-90"
                )}
              />
            </button>

            {isProfileDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsProfileDropdownOpen(false)}
                />
                <div className="absolute right-0 top-[calc(100%+12px)] w-60 bg-white border border-border shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] rounded-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="p-4 border-b border-border bg-brand/20">
                    <p className="text-sm font-bold text-text-primary px-1 truncate">
                      {displayName}
                    </p>
                    <p className="text-xs text-text-secondary px-1 truncate mt-0.5">
                      {user?.email}
                    </p>
                  </div>
                  <div className="p-2 border-b border-border">
                    <Link
                      href="/dashboard/settings"
                      className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-text-primary hover:bg-bg-section/80 rounded-xl transition-colors group"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <Settings
                        size={18}
                        className="text-text-secondary group-hover:text-text-primary"
                      />
                      Account Settings
                    </Link>
                  </div>
                  <div className="p-2">
                    <button
                      onClick={() => {
                        setIsProfileDropdownOpen(false);
                        handleLogout();
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                    >
                      <LogOut size={18} className="text-red-500" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        <NotificationTicker />

        {/* Mobile Role Switcher */}
        {showRoleToggle && (
          <div className="lg:hidden shrink-0 bg-white border-b border-border p-3 sticky top-0 z-[50] shadow-sm">
            <div className="bg-bg-main rounded-xl p-1 flex items-center gap-2">
              {(["vendor", "client"] as const).map((role) => (
                <button
                  key={role}
                  onClick={() => handleRoleSwitch(role)}
                  className={cn(
                    "transition-all font-medium rounded-lg flex-1 py-1.5 text-[13px] sm:text-sm capitalize",
                    activeRole === role
                      ? "bg-brand text-text-primary shadow-sm font-bold"
                      : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 pb-24 lg:pb-6 scrollbar-elegant w-full relative">
          <Suspense
            fallback={
              <div className="flex flex-col items-center justify-center min-h-[50vh]">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-primary/20 rounded-full" />
                  <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin absolute top-0 left-0" />
                </div>
                <p className="text-text-secondary font-medium mt-4 animate-pulse">
                  Loading...
                </p>
              </div>
            }
          >
            {children}
          </Suspense>
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-[60] bg-white border-t border-border px-1 pb-safe">
          <div className="flex items-center justify-around">
            {mobileNavItems.map((item) => {
              const isActive = isNavActive(item.href);
              const badge = getBadge((item as any).pendingKey);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex flex-col items-center gap-0.5 py-2 px-2 rounded-xl transition-colors min-w-0 flex-1 relative",
                    isActive ? "text-text-primary" : "text-text-muted"
                  )}
                >
                  <div className="relative">
                    <item.icon size={20} />
                    {badge > 0 && (
                      <span className="absolute -top-1 -right-1.5 w-2 h-2 bg-callout rounded-full border border-white" />
                    )}
                  </div>
                  <span
                    className={cn(
                      "text-[10px] font-semibold truncate w-full text-center",
                      isActive ? "text-text-primary" : "text-text-muted"
                    )}
                  >
                    {item.label}
                  </span>
                  {isActive && (
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-brand rounded-full" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      <OnboardingWizard />
    </div>
  );
}
