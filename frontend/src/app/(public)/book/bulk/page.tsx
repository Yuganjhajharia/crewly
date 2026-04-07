import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { BulkBookForm } from "@/components/features/booking/BulkBookForm";

export const dynamic = "force-dynamic";

export default function PublicBulkBookPage() {
  return (
    <div className="min-h-screen bg-bg-muted relative py-12 md:py-20 px-4 sm:px-6">
      <Suspense fallback={
        <div className="flex flex-col items-center justify-center py-32 text-text-secondary">
          <Loader2 className="h-8 w-8 animate-spin mb-4" />
          <p>Loading booking workspace...</p>
        </div>
      }>
        <BulkBookForm />
      </Suspense>
    </div>
  );
}
