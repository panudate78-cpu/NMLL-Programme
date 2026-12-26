import { publicPageMetadata } from "@/lib/public-metadata";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { galleryImages } from "@/db/schema";
import { fileUrl } from "@/lib/file-url";
import type { GalleryItem } from "@/lib/gallery";
import { GalleryGrid } from "@/components/public/GalleryGrid";
import { EditorialHero } from "@/components/public/EditorialHero";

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
    <div>
      <EditorialHero
        eyebrow="Moments that made us"
        title="Fifty years, captured together"
        description="Explore finals days, presentations and memories from across New Malden Little League. Select any photograph to view it in full size."
        image="/gallery/finals-day-12.webp"
      />
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-navy-950/10 pb-5">
        <div>
          <p className="text-xs font-bold tracking-[0.16em] text-gold-foreground uppercase">The club in pictures</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-navy-950">Finals Day 2026</h2>
        </div>
        <span className="text-sm text-navy-950/60">Click a photograph to enlarge</span>
      </div>

      {/* Everything here comes from admin uploads (Website → Gallery) —
          the old baked-in showcase was removed so the club can manage
          the whole set from one place. */}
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
