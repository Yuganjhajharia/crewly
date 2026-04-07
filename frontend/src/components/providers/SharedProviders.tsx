'use client';

import { TRPCProvider } from "@/lib/trpc/Provider";
import { AuthProvider } from "@/store/AuthContext";
import { Toaster } from "react-hot-toast";
import { useState, useEffect } from "react";

export function SharedProviders({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Standard Next.js 15+ practice: Disable SSR for dynamic providers 
  // to avoid InvariantError during static build prerendering.
  if (!mounted) {
    return null;
  }

  return (
    <AuthProvider>
      <TRPCProvider>
        {children}
        <Toaster position="top-right" />
      </TRPCProvider>
    </AuthProvider>
  );
}
