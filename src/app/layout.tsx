import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/sidebar";
import ConvexClientProvider from "@/components/ConvexClientProvider";

export const metadata: Metadata = {
  title: "SentinelQ — Real-Time Fraud Network Detection Platform",
  description:
    "AI-driven fraud detection with tamper-proof audits. Detect fraud networks in real time, explain them with AI, and secure them on blockchain.",
  keywords: ["fraud detection", "AI", "blockchain", "fintech", "network analysis"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="gradient-bg bg-grid-pattern antialiased">
        <ConvexClientProvider>
          <Sidebar />
          <main className="md:ml-64 min-h-screen">
            <div className="p-6 md:p-8 max-w-7xl mx-auto">{children}</div>
          </main>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
