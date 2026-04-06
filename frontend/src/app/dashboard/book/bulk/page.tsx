export const metadata = {
  title: "Bulk Book Team | Crewly Dashboard",
  description: "Request an entire team of contractors at once",
};

import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { BulkBookForm } from "@/components/features/booking/BulkBookForm";

export default function DashboardBulkBookPage() {
  return (
    <div className="w-full">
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
