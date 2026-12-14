import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/primitives";
import "./globals.css";

export const metadata: Metadata = {
  // Absolute base so Open Graph, Twitter and canonical URLs resolve
  // correctly when the link is shared (e.g. on Facebook).
  metadataBase: new URL("https://www.nmllarchive.co.uk"),
  title: {
    default: "New Malden Little League: 50th Anniversary Archive",
    template: "%s | NMLL Anniversary Archive",
  },
  description:
    "The official archive of New Malden Little League football since 1978 — photographs, stories, timeline, sponsors and the 50th Anniversary Programme. A community project preserving half a century of local football.",
  applicationName: "NMLL Anniversary Archive",
  keywords: [
    "New Malden Little League",
    "NMLL",
    "New Malden football",
    "youth football",
    "community football",
    "football archive",
    "50th anniversary",
    "football history",
    "Kingston upon Thames football",
    "since 1978",
  ],
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: "New Malden Little League Anniversary Archive",
    url: "https://www.nmllarchive.co.uk",
    // title / description / image fall back to each page's own values
    // (the app-level opengraph-image supplies the share card picture).
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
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
