import { publicPageMetadata } from "@/lib/public-metadata";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { galleryImages } from "@/db/schema";
import { fileUrl } from "@/lib/file-url";
import type { GalleryItem } from "@/lib/gallery";
import { GalleryGrid } from "@/components/public/GalleryGrid";

export const dynamic = "force-dynamic";

export const metadata = publicPageMetadata({
  title: "Gallery",
  description:
    "Browse New Malden Little League photographs: finals days, teams and moments from fifty years of community football. New pictures added regularly.",
  path: "/gallery",
});

/**
 * Public gallery: the curated finals-day showcase plus every picture
 * admins add from /admin/gallery (the form-free website picture wall —
 * separate from the archive).
 */
export default async function GalleryPage() {
  const db = await getDb();
  const rows = await db
    .select()
    .from(galleryImages)
    .orderBy(desc(galleryImages.createdAt), desc(galleryImages.id));

  // Same showcase rhythm as the curated section: every 6th uploaded
  // picture becomes a large 2×2 tile so the wall keeps its "larger one
  // every so often" feel as photos are added.
  const added: GalleryItem[] = rows
    .filter((r) => r.filepath)
    .map((r, i) => ({ src: fileUrl(r.filepath), alt: "", wide: i % 6 === 2 }));

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <p className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">
        Fifty years of football
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold md:text-4xl">Gallery</h1>
      <p className="mt-4 max-w-2xl text-navy-950/70">
        Scenes from finals days, presentations and matches across the league — and pictures added
        along the way. Click any picture to view it full size.
      </p>

      {/* Everything here comes from admin uploads (Website → Gallery) —
          the old baked-in showcase was removed so the club can manage
          the whole set from one place. */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold">Finals Day 2026</h2>
        {added.length > 0 ? (
          <div className="mt-6">
            <GalleryGrid items={added} />
          </div>
        ) : (
          <p className="mt-6 rounded-xl border border-navy-950/10 bg-white px-5 py-4 text-sm text-navy-950/60">
            More photographs are on their way — check back soon, or{" "}
            <Link
              href="/contribute"
              className="font-semibold text-gold underline-offset-2 hover:underline"
            >
              contribute one
            </Link>
            .
          </p>
        )}
      </section>
    </div>
  );
}
