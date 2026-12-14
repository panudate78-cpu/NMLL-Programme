"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { HONOURS_UNVEILED, TIMELINE_HIGHLIGHTS_SHOWN } from "@/lib/features";

const NAV = [
  { href: "/gallery", label: "Gallery" },
  ...(HONOURS_UNVEILED ? [{ href: "/honours", label: "Honours" }] : []),
  { href: "/about", label: "About" },
  { href: "/contribute", label: "Contribute" },
  { href: "/contact", label: "Contact" },
  { href: "/sponsors", label: "Sponsor the league" },
  ...(TIMELINE_HIGHLIGHTS_SHOWN
    ? [{ href: "/timeline-highlights", label: "Timeline Highlights" }]
    : []),
];

export function PublicSiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-navy-950/10 bg-[#faf8f4]/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-4">
        <Link href="/" className="flex shrink-0 items-center" aria-label="NMLL Archive home">
          <Image
            src="/nmll-league-logo.png"
            alt="New Malden Little League"
            width={1024}
            height={992}
            className="h-20 w-auto md:h-28"
          />
        </Link>
        <nav className="flex flex-wrap items-center gap-1 text-sm">
          {NAV.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg border-2 px-3.5 py-2 font-semibold shadow-sm transition-all",
                  active
                    ? "border-navy-950 bg-navy-950 text-white shadow-md"
                    : "border-navy-950/70 bg-white/90 text-navy-950 hover:-translate-y-0.5 hover:border-navy-950 hover:bg-white hover:shadow-md",
                )}
              >
                {item.label}
              </Link>
            );
          })}
          {/* Gold CTA — always stands out (never switches to the active style). */}
          <Link
            href="/register"
            className="ml-1 rounded-lg border-2 border-navy-950 bg-gold px-4 py-2 font-bold text-navy-950 shadow-md transition-all hover:-translate-y-0.5 hover:bg-gold/80 hover:shadow-lg"
          >
            Register your interest
          </Link>
        </nav>
      </div>
    </header>
  );
}
