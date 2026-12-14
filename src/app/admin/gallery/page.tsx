import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { galleryImages } from "@/db/schema";
import { GalleryManager } from "@/components/admin/GalleryManager";

export const dynamic = "force-dynamic";

export const metadata = { title: "Gallery — NMLL Archive" };

/**
 * Website gallery admin — pick pictures, done. Deliberately NOT part of
 * the archive: no forms, no metadata, no safeguarding visibility (site
 * content only). See src/app/(public)/gallery for the public page.
 */
export default async function AdminGalleryPage() {
  const db = await getDb();
  const rows = await db
    .select()
    .from(galleryImages)
    .orderBy(desc(galleryImages.createdAt), desc(galleryImages.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold">Gallery</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pictures shown on the public Gallery page — the quick, form-free way to add images.
          Archive records live under Photographs; this is just the website picture wall.
        </p>
      </div>
      <GalleryManager images={rows.map((r) => ({ id: r.id, filepath: r.filepath }))} />
    </div>
  );
}
