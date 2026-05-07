"use client";

import React, { useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight } from "lucide-react";
import { useAuth } from "@/store/AuthContext";
import { Button } from "@/components/ui/button";
import { NotificationTicker } from "@/components/ui/notification-ticker";
import { NAV_LINKS } from "@/constants";
import { cn } from "@/lib/utils";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user } = useAuth();
  const isHomePage = pathname === "/";

  const { scrollY } = useScroll();
  const [scrollRange, setScrollRange] = useState([1500, 1900]);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      // Fade in between 60vh and 100vh of scrolling so it perfectly matches the IntroAnimationSection
      setScrollRange([window.innerHeight * 0.6, window.innerHeight * 1.0]);
    }
  }, []);
  
  // Navbar starts hidden and reveals as we scroll through the intro section
  const opacity = useTransform(scrollY, scrollRange, [0, 1]);
  const y = useTransform(scrollY, scrollRange, [-20, 0]);

  return (
    <motion.header 
      style={isHomePage ? { opacity, y } : {}}
      className={cn(
        "z-50 flex flex-col w-full shadow-sm",
        isHomePage ? "fixed top-0" : "sticky top-0"
      )}
    >
      <NotificationTicker />
      <div className="bg-white/90 backdrop-blur-md border-b border-border w-full">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[72px]">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group transition-transform hover:scale-[1.02]">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-md group-hover:bg-primary-hover transition-colors">
              <span className="text-white font-bold text-lg">C</span>
            </div>
            <span className="text-xl font-extrabold text-text-primary tracking-tight">Crewly</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const targetHref = user && link.href === "/browse" ? "/dashboard/browse" : link.href;
              return (
              <Link
                key={link.href}
                href={targetHref}
                className={cn(
                  "px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200",
                  pathname === targetHref
                    ? "text-primary bg-bg-section"
                    : "text-text-primary hover:text-callout hover:bg-bg-section"
                )}
              >
                {link.label}
              </Link>
            )})}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <Link href="/dashboard">
                <Button size="sm">Go to Dashboard <ArrowRight size={14} className="ml-2" /></Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="secondary" size="sm">Log In</Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 text-text-secondary hover:text-text-primary"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-border absolute top-full left-0 w-full shadow-lg z-40">
          <div className="max-w-[1280px] mx-auto px-4 py-4">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const targetHref = user && link.href === "/browse" ? "/dashboard/browse" : link.href;
                return (
                <Link
                  key={link.href}
                  href={targetHref}
                  className={cn(
                    "px-4 py-3 text-base font-medium rounded-xl transition-colors",
                    pathname === targetHref
                      ? "text-primary bg-bg-main"
                      : "text-text-secondary hover:text-text-primary hover:bg-bg-main"
                  )}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              )})}
            </nav>
            <div className="mt-4 pt-4 border-t border-border flex flex-col gap-2">
              {user ? (
                <Link href="/dashboard">
                  <Button className="w-full">Go to Dashboard <ArrowRight size={14} className="ml-2" /></Button>
                </Link>
              ) : (
                <>
                  <Link href="/login">
                    <Button variant="secondary" className="w-full">Log In</Button>
                  </Link>
                  <Link href="/signup">
                    <Button className="w-full">Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </motion.header>
  );
}
