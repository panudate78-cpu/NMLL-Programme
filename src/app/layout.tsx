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
    default: "New Malden Little League Archive | 50th Anniversary",
    template: "%s | New Malden Little League Archive",
  },
  description:
    "Explore the New Malden Little League Archive: local football photographs, stories and history since 1978, plus the 50th Anniversary Programme planned for 2028.",
  applicationName: "New Malden Little League Archive",
  authors: [{ name: "New Malden Little League" }],
  creator: "New Malden Little League",
  publisher: "New Malden Little League",
  keywords: [
    "New Malden Little League Archive",
    "NMLL Archive",
    "New Malden Little League",
    "New Malden football history",
    "New Malden youth football",
    "Kingston upon Thames local history",
    "community football archive",
    "football photographs and programmes",
    "NMLL 50th Anniversary Programme",
    "New Malden since 1978",
  ],
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: "New Malden Little League Archive",
    title: "New Malden Little League Archive | 50th Anniversary",
    description:
      "Explore New Malden Little League football history since 1978 — photographs, stories, programmes and the 50th Anniversary Programme.",
    url: "https://www.nmllarchive.co.uk",
    // The app-level opengraph-image supplies the share card picture.
  },
  twitter: {
    card: "summary_large_image",
    title: "New Malden Little League Archive | 50th Anniversary",
    description:
      "Explore New Malden Little League football history since 1978 — photographs, stories, programmes and the 50th Anniversary Programme.",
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
