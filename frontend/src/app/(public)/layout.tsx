import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SharedProviders } from "@/components/providers/SharedProviders";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SharedProviders>
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </SharedProviders>
  );
}
