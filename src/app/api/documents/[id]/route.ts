import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { documents } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";
import { deleteUpload, saveUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(documents).where(eq(documents.id, Number(id))).limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  try {
    const contentType = req.headers.get("content-type") ?? "";
    const patch: Partial<typeof documents.$inferInsert> = { updatedAt: Math.floor(Date.now() / 1000) };

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      if (file instanceof File && file.size > 0) {
        const saved = await saveUpload(file, "documents");
        if (row.filepath) deleteUpload(row.filepath);
        patch.filepath = saved.filename;
        patch.originalFilename = saved.originalFilename;
        patch.mimeType = saved.mimeType;
      } else if (form.has("filepath")) {
        // Replace with a file already in Blob storage (client-side upload).
        const next = String(form.get("filepath") ?? "").trim();
        if (next && next !== row.filepath) {
          if (row.filepath) deleteUpload(row.filepath);
          patch.filepath = next;
          patch.originalFilename = String(form.get("originalFilename") ?? "").trim() || null;
          patch.mimeType = String(form.get("mimeType") ?? "").trim() || null;
        }
      }
      if (form.has("title")) patch.title = String(form.get("title"));
      if (form.has("description")) patch.description = String(form.get("description"));
      if (form.has("contributor")) patch.contributor = String(form.get("contributor"));
      if (form.has("documentType")) patch.documentType = String(form.get("documentType"));
      if (form.has("visibility")) patch.visibility = String(form.get("visibility"));
      if (form.has("year")) {
        const y = String(form.get("year") ?? "").trim();
        patch.year = y ? Number(y) : null;
      }
      if (form.has("includeInProgramme"))
        patch.includeInProgramme = form.get("includeInProgramme") === "true" || form.get("includeInProgramme") === "on";
    } else {
      const body = await readJson<Record<string, unknown>>(req);
      if (body.title !== undefined) patch.title = String(body.title);
      if (body.description !== undefined) patch.description = String(body.description);
      if (body.contributor !== undefined) patch.contributor = String(body.contributor);
      if (body.documentType !== undefined) patch.documentType = String(body.documentType);
      if (body.visibility !== undefined) patch.visibility = String(body.visibility);
      if (body.year !== undefined) {
        const y = body.year === null || body.year === "" ? null : Number(body.year);
        patch.year = y && Number.isFinite(y) ? y : null;
      }
      if (body.includeInProgramme !== undefined) patch.includeInProgramme = Boolean(body.includeInProgramme);
    }

    const updated = (await db.update(documents).set(patch).where(eq(documents.id, row.id)).returning())[0];
    await logActivity("updated", "document", row.id, updated?.title ?? row.title);
    return ok(updated);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Update failed", 500);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(documents).where(eq(documents.id, Number(id))).limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  await db.delete(documents).where(eq(documents.id, row.id));
  if (row.filepath) deleteUpload(row.filepath);
  await logActivity("deleted", "document", row.id, row.title);
  return ok({ ok: true });
}
