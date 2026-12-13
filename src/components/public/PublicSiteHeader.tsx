"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/contribute", label: "Contribute" },
  { href: "/contact", label: "Contact" },
  { href: "/timeline-highlights", label: "Timeline Highlights" },
];

export function PublicSiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-navy-950/10 bg-[#faf8f4]/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-gold font-display text-sm font-bold text-gold">
            50
          </span>
          <span className="leading-tight">
            <span className="block font-display text-sm font-semibold">New Malden Little League</span>
            <span className="block text-[10px] tracking-widest text-navy-950/50 uppercase">
              Anniversary Archive
            </span>
          </span>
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
        </nav>
      </div>
    </header>
  );
}
