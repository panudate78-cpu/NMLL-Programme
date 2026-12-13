import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/primitives";
import "./globals.css";

export const metadata: Metadata = {
  title: "NMLL 50th Anniversary Archive — New Malden Little League",
  description:
    "The central historical archive, content management and programme generation system for New Malden Little League's first 50 years. Photographs, stories, timeline, sponsors and the anniversary programme — one source of truth.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <TooltipProvider delayDuration={250}>{children}</TooltipProvider>
        <Toaster />
      </body>
    </html>
  );
}
