import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { PublicSiteHeader } from "@/components/public/PublicSiteHeader";
import { SiteBackdrop } from "@/components/public/SiteBackdrop";
import { CookieNotice } from "@/components/public/CookieNotice";
import { trackPageView } from "@/lib/queries";

// Visitor counting needs a per-request render of every public page.
export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    default: "New Malden Little League Archive",
    template: "%s | New Malden Little League Archive",
  },
  description:
    "Explore the New Malden Little League Archive: local football photographs, stories and history since 1978, plus the 50th Anniversary Programme planned for 2028.",
};

/**
 * Public face of the project: Home, About, Contribute, Contact and
 * (optionally) Timeline Highlights. Archive management lives under /admin.
 */
export default async function PublicLayout({ children }: { children: ReactNode }) {
  // Count the visit — but never let the counter break the page.
  try {
    await trackPageView();
  } catch {
    /* stats are best-effort */
  }
  return (
    <div className="flex min-h-screen flex-col bg-[#f5f6f8] text-navy-950">
      <SiteBackdrop />
      <PublicSiteHeader />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-white/10 bg-navy-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-9 text-sm text-white/65 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <Image
              src="/nmll-league-logo.png"
              alt="New Malden Little League Football"
              width={1024}
              height={992}
              className="h-14 w-auto shrink-0"
            />
            <div>
              <div className="font-display font-semibold text-white">
                New Malden Little League Archive
              </div>
              <div className="mt-1">Preserving the history of NMLL football since 1978.</div>
            </div>
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end">
            <div className="flex gap-5">
              <Link href="/contribute" className="transition-colors hover:text-white">
                Contribute
              </Link>
              <Link href="/contact" className="transition-colors hover:text-white">
                Contact
              </Link>
              <span className="text-white/40">nmllarchive.co.uk</span>
            </div>
            <div className="text-xs text-white/45">
              Built, maintained and hosted by{" "}
              <a
                href="https://launchpadstudio.uk/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-white"
              >
                Launchpad Studio
              </a>
            </div>
          </div>
        </div>
      </footer>
      <CookieNotice />
    </div>
  );
}
