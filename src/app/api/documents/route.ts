import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { documents } from "@/db/schema";
import { fail, logActivity, ok } from "@/lib/api";
import { saveUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const type = url.searchParams.get("type");
  const db = await getDb();
  const rows = await db
    .select()
    .from(documents)
    .where(type ? eq(documents.documentType, type) : undefined)
    .orderBy(desc(documents.year), desc(documents.createdAt));
  return ok(rows);
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const title = String(form.get("title") ?? "").trim() || "Untitled document";
    const yearRaw = String(form.get("year") ?? "").trim();
    const year = yearRaw ? Number(yearRaw) : null;
    const file = form.get("file");
    const saved = file instanceof File && file.size > 0 ? await saveUpload(file, "documents") : null;

    const db = await getDb();
    const inserted = (
      await db
        .insert(documents)
        .values({
          title,
          year: year && Number.isFinite(year) ? year : null,
          documentType: String(form.get("documentType") ?? "newspaper"),
          contributor: String(form.get("contributor") ?? ""),
          description: String(form.get("description") ?? ""),
          filepath: saved?.filename ?? String(form.get("filepath") ?? ""),
          originalFilename:
            saved?.originalFilename ??
            (String(form.get("originalFilename") ?? "").trim() || null),
          mimeType: saved?.mimeType ?? (String(form.get("mimeType") ?? "").trim() || null),
          includeInProgramme:
            form.get("includeInProgramme") === "true" || form.get("includeInProgramme") === "on",
          visibility: String(form.get("visibility") ?? "admin_only"),
        })
        .returning()
    )[0];
    await logActivity("created", "document", inserted.id, inserted.title);
    return ok(inserted, 201);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Upload failed", 500);
  }
}
