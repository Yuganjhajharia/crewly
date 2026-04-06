import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { TRPCProvider } from "@/lib/trpc/Provider";
import { AuthProvider } from "@/store/AuthContext";
import { Toaster } from "react-hot-toast";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Crewly – Find Your Crew, Instantly",
  description:
    "Crewly is the real-time B2B Resource Marketplace that connects companies needing skilled resources with staffing agencies. Reduce hiring time from days to under 1 hour.",
  keywords: [
    "Resource Marketplace",
    "B2B staffing",
    "construction contractors",
    "IT contractors",
    "engineering staffing",
    "hire contractors",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${jakarta.variable} font-sans antialiased`} suppressHydrationWarning>
        <AuthProvider>
          <TRPCProvider>
            {children}
            <Toaster position="top-right" />
          </TRPCProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
