import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { photos } from "@/db/schema";
import { fileUrl } from "@/lib/file-url";
import { GALLERY, type GalleryItem } from "@/lib/gallery";
import { GalleryGrid } from "@/components/public/GalleryGrid";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photographs from New Malden Little League — finals days, teams and moments from fifty years of community football. New pictures added regularly.",
  alternates: { canonical: "/gallery" },
};

/**
 * Public gallery: the curated finals-day showcase plus every photograph
 * admins have marked "Future Public Archive" (the safeguarding default
 * keeps everything else private).
 */
export default async function GalleryPage() {
  const db = await getDb();
  const rows = await db
    .select()
    .from(photos)
    .where(eq(photos.visibility, "future_public"))
    .orderBy(desc(photos.createdAt));

  const archive: GalleryItem[] = rows
    .filter((p) => p.filepath)
    .map((p) => ({
      src: fileUrl(p.filepath),
      alt: p.description || p.title,
      caption: p.description || p.title,
    }));

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <p className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">
        Fifty years of football
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold md:text-4xl">Gallery</h1>
      <p className="mt-4 max-w-2xl text-navy-950/70">
        Scenes from finals days, presentations and matches across the league — and photographs
        contributed to the archive. Click any picture to view it full size.
      </p>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold">Finals day</h2>
        <p className="mt-2 max-w-2xl text-navy-950/65">
          Teams, trophies and presentations from last season&apos;s finals day.
        </p>
        <div className="mt-6">
          <GalleryGrid items={GALLERY} />
        </div>
      </section>

      {archive.length > 0 ? (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-semibold">From the archive</h2>
          <p className="mt-2 max-w-2xl text-navy-950/65">
            Photographs released for the public archive — more added as they are cleared.
          </p>
          <div className="mt-6">
            <GalleryGrid items={archive} />
          </div>
        </section>
      ) : (
        <p className="mt-14 rounded-xl border border-navy-950/10 bg-white px-5 py-4 text-sm text-navy-950/60">
          More photographs are on their way — check back soon, or{" "}
          <Link href="/contribute" className="font-semibold text-gold underline-offset-2 hover:underline">
            contribute one
          </Link>
          .
        </p>
      )}
    </div>
  );
}
