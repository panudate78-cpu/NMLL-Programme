"use client";

import { usePathname } from "next/navigation";

type Backdrop = { src: string; fit: "cover" | "contain" };

/**
 * A faint, per-page watermark across the public site — just enough to take
 * the hard white edge off, never enough to fight the content. Every image is
 * real club material (no stock or AI): finals-day photographs for the photo
 * pages, the crest and the trophy as centred watermarks. Rendered as a fixed
 * multiply-blend layer under the sticky header (z-30 < header's z-40) and
 * pointer-transparent, so it tints the page without ever blocking clicks.
 */
const PAGES: Array<{ match: string; bg: Backdrop }> = [
  { match: "/sponsors", bg: { src: "/nmll-trophy.png", fit: "contain" } },
  { match: "/about", bg: { src: "/nmll-league-logo.png", fit: "contain" } },
  { match: "/contact", bg: { src: "/finals-day-presentation-01.webp", fit: "cover" } },
  { match: "/contribute", bg: { src: "/gallery/finals-day-01.webp", fit: "cover" } },
  { match: "/timeline-highlights", bg: { src: "/gallery/finals-day-06.webp", fit: "cover" } },
  { match: "/", bg: { src: "/gallery/finals-day-02.webp", fit: "cover" } },
];

export function SiteBackdrop() {
  const pathname = usePathname() || "/";
  const entry =
    PAGES.find((p) => (p.match === "/" ? pathname === "/" : pathname.startsWith(p.match))) ??
    PAGES[PAGES.length - 1];
  const { src, fit } = entry.bg;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 opacity-[0.08] mix-blend-multiply"
      style={{
        backgroundImage: `url("${src}")`,
        backgroundSize: fit === "cover" ? "cover" : "contain",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    />
  );
}
