"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-bg-main flex items-center justify-center px-4">
      <Card className="text-center py-12 px-8 max-w-md">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle size={32} className="text-red-500" />
        </div>
        <h2 className="text-xl font-semibold text-text-primary mb-2">
          Something went wrong
        </h2>
        <p className="text-text-secondary mb-6 text-sm">
          An unexpected error occurred. Please try again or return to the home page.
        </p>
        <div className="flex items-center gap-3 justify-center">
          <Button onClick={reset} variant="secondary" className="gap-2">
            <RotateCcw size={16} />
            Try Again
          </Button>
          <Link href="/">
            <Button className="gap-2">
              <Home size={16} />
              Home
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
