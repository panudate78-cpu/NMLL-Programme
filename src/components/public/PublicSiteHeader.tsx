"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { HONOURS_UNVEILED, TIMELINE_HIGHLIGHTS_SHOWN } from "@/lib/features";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/gallery", label: "Gallery" },
  ...(HONOURS_UNVEILED ? [{ href: "/honours", label: "Honours" }] : []),
  { href: "/about", label: "About" },
  { href: "/contribute", label: "Contribute" },
  { href: "/contact", label: "Contact" },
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
                  "rounded-full px-3 py-1.5 font-medium transition-colors",
                  active
                    ? "bg-navy-950 text-white"
                    : "text-navy-950/60 hover:bg-navy-950/5 hover:text-navy-950",
                )}
              >
                {item.label}
              </Link>
            );
          })}
          {/* Gold CTA — always stands out (never switches to the active style). */}
          <Link
            href="/contact#register"
            className="ml-1 rounded-full bg-gold px-4 py-1.5 font-semibold text-navy-950 shadow-sm transition hover:bg-gold/80"
          >
            Register your interest
          </Link>
        </nav>
      </div>
    </header>
  );
}
