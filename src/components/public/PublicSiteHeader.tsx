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
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950 text-white shadow-[0_8px_24px_rgba(13,31,51,0.12)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-4 sm:px-6">
        <Link href="/" className="flex min-w-0 shrink-0 items-center gap-3 py-2" aria-label="NMLL Archive home">
          <Image
            src="/nmll-league-logo.png"
            alt="New Malden Little League"
            width={1024}
            height={992}
            priority
            className="h-14 w-auto sm:h-[4.25rem]"
          />
          <span className="hidden min-w-0 border-l border-white/20 pl-3 sm:block">
            <span className="block font-display text-sm font-semibold leading-tight tracking-wide">New Malden Little League</span>
            <span className="mt-1 block text-[10px] font-medium tracking-[0.16em] text-white/55 uppercase">Archive · Est. 1978</span>
          </span>
        </Link>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-4">
          <nav aria-label="Main navigation" className="flex min-w-0 items-center gap-0.5 overflow-x-auto py-2 text-xs [scrollbar-width:none] sm:gap-1 sm:text-sm [&::-webkit-scrollbar]:hidden">
            {NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "shrink-0 rounded-md px-2 py-2 font-medium transition-colors sm:px-3",
                    active ? "bg-white/12 text-white" : "text-white/75 hover:bg-white/8 hover:text-white",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <Link
            href="/register"
            className="shrink-0 rounded-md bg-gold px-3 py-2 text-xs font-bold text-navy-950 shadow-sm transition hover:bg-[#d1a52c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-4 sm:text-sm"
          >
            <span className="sm:hidden">Register</span>
            <span className="hidden sm:inline">Register your interest</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
