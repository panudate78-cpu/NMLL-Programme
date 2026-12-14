import type { MetadataRoute } from "next";
import { HONOURS_UNVEILED, TIMELINE_HIGHLIGHTS_SHOWN } from "@/lib/features";

const BASE = "https://www.nmllarchive.co.uk";

/**
 * Keep the sitemap limited to canonical, public pages that are ready for
 * discovery. Omit lastModified: updating it on every request would falsely
 * signal that every page changes continuously.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/gallery", changeFrequency: "weekly", priority: 0.9 },
    { path: "/about", changeFrequency: "monthly", priority: 0.8 },
    { path: "/contribute", changeFrequency: "monthly", priority: 0.8 },
    { path: "/register", changeFrequency: "monthly", priority: 0.8 },
    { path: "/sponsors", changeFrequency: "monthly", priority: 0.7 },
    { path: "/contact", changeFrequency: "yearly", priority: 0.5 },
  ];

  if (TIMELINE_HIGHLIGHTS_SHOWN) {
    pages.push({ path: "/timeline-highlights", changeFrequency: "weekly", priority: 0.7 });
  }
  if (HONOURS_UNVEILED) {
    pages.push({ path: "/honours", changeFrequency: "monthly", priority: 0.7 });
  }

  return pages.map(({ path, ...hints }) => ({ url: `${BASE}${path}`, ...hints }));
}
