import { SharedProviders } from "@/components/providers/SharedProviders";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SharedProviders>
      <div className="min-h-screen bg-bg-main font-sans antialiased">
        {children}
      </div>
    </SharedProviders>
  );
}
