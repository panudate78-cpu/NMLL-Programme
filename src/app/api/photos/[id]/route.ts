import { eq } from "drizzle-orm";
import { db } from "@/db";
import { photos } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";
import { deleteUpload, saveUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const row = db.select().from(photos).where(eq(photos.id, Number(id))).get();
  if (!row) return fail("Not found", 404);
  try {
    const contentType = req.headers.get("content-type") ?? "";
    const patch: Partial<typeof photos.$inferInsert> = { updatedAt: Math.floor(Date.now() / 1000) };

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      if (file instanceof File && file.size > 0) {
        const saved = await saveUpload(file, "photos");
        if (row.filepath) deleteUpload(row.filepath);
        patch.filepath = saved.filename;
        patch.originalFilename = saved.originalFilename;
        patch.mimeType = saved.mimeType;
      }
      const yearRaw = String(form.get("year") ?? row.year ?? "").trim();
      if (yearRaw) {
        patch.year = Number(yearRaw);
        patch.decade = `${Math.floor(Number(yearRaw) / 10) * 10}s`;
      } else if (form.has("year")) {
        patch.year = null;
        patch.decade = String(form.get("decade") ?? "");
      }
      for (const key of ["title", "description", "tags", "people", "teams", "contributor", "decade"] as const) {
        if (form.has(key)) patch[key] = String(form.get(key) ?? "");
      }
      if (form.has("featured")) patch.featured = form.get("featured") === "true" || form.get("featured") === "on";
      if (form.has("includeInProgramme"))
        patch.includeInProgramme = form.get("includeInProgramme") === "true" || form.get("includeInProgramme") === "on";
    } else {
      const body = await readJson<Record<string, unknown>>(req);
      if (body.title !== undefined) patch.title = String(body.title);
      if (body.description !== undefined) patch.description = String(body.description);
      if (body.tags !== undefined) patch.tags = String(body.tags);
      if (body.people !== undefined) patch.people = String(body.people);
      if (body.teams !== undefined) patch.teams = String(body.teams);
      if (body.contributor !== undefined) patch.contributor = String(body.contributor);
      if (body.year !== undefined) {
        const y = body.year === null || body.year === "" ? null : Number(body.year);
        patch.year = y && Number.isFinite(y) ? y : null;
        patch.decade = patch.year ? `${Math.floor(patch.year / 10) * 10}s` : String(body.decade ?? row.decade);
      }
      if (body.decade !== undefined) patch.decade = String(body.decade);
      if (body.featured !== undefined) patch.featured = Boolean(body.featured);
      if (body.includeInProgramme !== undefined) patch.includeInProgramme = Boolean(body.includeInProgramme);
    }

    const updated = db.update(photos).set(patch).where(eq(photos.id, row.id)).returning().get();
    logActivity("updated", "photo", row.id, updated?.title ?? row.title);
    return ok(updated);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Update failed", 500);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const row = db.select().from(photos).where(eq(photos.id, Number(id))).get();
  if (!row) return fail("Not found", 404);
  db.delete(photos).where(eq(photos.id, row.id)).run();
  if (row.filepath) deleteUpload(row.filepath);
  logActivity("deleted", "photo", row.id, row.title);
  return ok({ ok: true });
}
