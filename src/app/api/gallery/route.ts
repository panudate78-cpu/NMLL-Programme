import { getDb } from "@/db";
import { galleryImages } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";
import { deleteUpload, saveUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

/**
 * Website gallery — deliberately separate from the archive.
 *
 * POST accepts either:
 *  - JSON { url } after a direct-to-blob upload from the admin picker, or
 *  - multipart "files" (local dev / no blob configured), one request per
 *    file to stay under the serverless body cap.
 *
 * No title/description/visibility: this is site content, not a record.
 * Gated by the admin proxy (only /api/submissions and /api/upload are
 * public exceptions).
 */
export async function POST(req: Request) {
  try {
    const db = await getDb();
    const ct = req.headers.get("content-type") ?? "";
    const inserted: number[] = [];

    if (ct.includes("application/json")) {
      const body = await readJson<Record<string, unknown>>(req).catch(
        (): Record<string, unknown> => ({}),
      );
      const url = String(body.url ?? "").trim();
      if (!url || url.length > 2048) return fail("Missing image URL", 400);
      if (!/^(https?:\/\/|\/)/.test(url)) return fail("Invalid image URL", 400);
      const rows = await db.insert(galleryImages).values({ filepath: url }).returning();
      inserted.push(...rows.map((r) => r.id));
    } else {
      const form = await req.formData();
      const files = form
        .getAll("files")
        .filter((f): f is File => f instanceof File);
      if (!files.length) return fail("No files", 400);
      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          return fail(`“${file.name}” is not an image`, 400);
        }
        const saved = await saveUpload(file, "gallery");
        const rows = await db
          .insert(galleryImages)
          .values({ filepath: saved.filename })
          .returning();
        inserted.push(...rows.map((r) => r.id));
      }
    }

    if (inserted.length) {
      await logActivity(
        "created",
        "gallery",
        inserted[0],
        `added ${inserted.length} picture${inserted.length === 1 ? "" : "s"} to the website gallery`,
      );
    }
    return ok({ ok: true, ids: inserted });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Upload failed", 500);
  }
}

/** Remove EVERY gallery picture at once (files too) — the bulk reset. */
export async function DELETE() {
  try {
    const db = await getDb();
    const rows = await db.delete(galleryImages).returning();
    for (const r of rows) deleteUpload(r.filepath); // fire-and-forget
    if (rows.length) {
      await logActivity(
        "deleted",
        "gallery",
        null,
        `cleared all ${rows.length} website gallery picture${rows.length === 1 ? "" : "s"}`,
      );
    }
    return ok({ ok: true, removed: rows.length });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Clear failed", 500);
  }
}
