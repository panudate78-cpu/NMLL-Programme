import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { photos } from "@/db/schema";
import { fail, logActivity, ok } from "@/lib/api";
import { saveUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const decade = url.searchParams.get("decade");
  const programmeOnly = url.searchParams.get("programme") === "1";
  const conditions = [];
  if (decade) conditions.push(eq(photos.decade, decade));
  if (programmeOnly) conditions.push(eq(photos.includeInProgramme, true));
  const db = await getDb();
  const rows = await db
    .select()
    .from(photos)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(photos.year), desc(photos.createdAt));
  return ok(rows);
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    const title = String(form.get("title") ?? "").trim() || "Untitled photograph";
    const yearRaw = String(form.get("year") ?? "").trim();
    const year = yearRaw ? Number(yearRaw) : null;
    const decade = year ? `${Math.floor(year / 10) * 10}s` : String(form.get("decade") ?? "").trim();

    let saved: Awaited<ReturnType<typeof saveUpload>> | null = null;
    if (file instanceof File && file.size > 0) {
      saved = await saveUpload(file, "photos");
    }

    const db = await getDb();
    const inserted = (
      await db
        .insert(photos)
        .values({
          title,
          year: year && Number.isFinite(year) ? year : null,
          decade,
          description: String(form.get("description") ?? ""),
          tags: String(form.get("tags") ?? ""),
          people: String(form.get("people") ?? ""),
          teams: String(form.get("teams") ?? ""),
          contributor: String(form.get("contributor") ?? ""),
          filepath: saved?.filename ?? String(form.get("filepath") ?? ""),
          originalFilename:
            saved?.originalFilename ??
            (String(form.get("originalFilename") ?? "").trim() || null),
          mimeType: saved?.mimeType ?? (String(form.get("mimeType") ?? "").trim() || null),
          featured: form.get("featured") === "true" || form.get("featured") === "on",
          includeInProgramme:
            form.get("includeInProgramme") === "true" || form.get("includeInProgramme") === "on",
          visibility: String(form.get("visibility") ?? "admin_only"),
        })
        .returning()
    )[0];
    await logActivity("created", "photo", inserted.id, inserted.title);
    return ok(inserted, 201);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Upload failed", 500);
  }
}
