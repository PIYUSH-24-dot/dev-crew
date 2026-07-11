import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "AI Software Engineer - Enterprise Agent Platform",
  description: "Transform simple business ideas into production-ready web and mobile apps with AI Orchestration.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased dark"
    >
      <body className="min-h-full flex flex-col bg-zinc-950 text-white selection:bg-purple-500/30">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
