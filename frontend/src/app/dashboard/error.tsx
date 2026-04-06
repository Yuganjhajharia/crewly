"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertTriangle, RotateCcw, LayoutDashboard } from "lucide-react";
import Link from "next/link";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard error:", error);
  }, [error]);

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <Card className="text-center py-12 px-8 max-w-md">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle size={32} className="text-red-500" />
        </div>
        <h2 className="text-xl font-semibold text-text-primary mb-2">
          Dashboard Error
        </h2>
        <p className="text-text-secondary mb-6 text-sm">
          Something went wrong loading this page. Please try again.
        </p>
        <div className="flex items-center gap-3 justify-center">
          <Button onClick={reset} variant="secondary" className="gap-2">
            <RotateCcw size={16} />
            Try Again
          </Button>
          <Link href="/dashboard">
            <Button className="gap-2">
              <LayoutDashboard size={16} />
              Dashboard
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
