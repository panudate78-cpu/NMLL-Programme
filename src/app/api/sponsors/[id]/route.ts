import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { sponsors } from "@/db/schema";
import { fail, isMultipart, logActivity, ok, readJson, readMultipart } from "@/lib/api";
import { deleteUpload, saveUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** FormData sends checkboxes as "true"/"false" strings — Boolean("false") is true! */
const truthy = (v: unknown) => v === true || v === "true";

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(sponsors).where(eq(sponsors.id, Number(id))).limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  try {
    const multipart = isMultipart(req);
    let body: Record<string, unknown>;
    let logo: string | undefined;
    if (multipart) {
      const { fields, file } = await readMultipart(req);
      body = fields;
      if (file) {
        const saved = await saveUpload(file, "sponsors");
        if (row.logo) deleteUpload(row.logo);
        logo = saved.filename;
      } else if (fields.filepath && fields.filepath !== row.logo) {
        if (row.logo) deleteUpload(row.logo);
        logo = fields.filepath;
      }
    } else {
      body = await readJson<Record<string, unknown>>(req);
      if (body.logo !== undefined) logo = String(body.logo);
    }
    const patch: Partial<typeof sponsors.$inferInsert> = { updatedAt: Math.floor(Date.now() / 1000) };
    if (body.businessName !== undefined) patch.businessName = String(body.businessName);
    if (body.year !== undefined) {
      patch.year = body.year === null || String(body.year).trim() === "" ? null : Number(body.year) || null;
    }
    if (body.contactName !== undefined) patch.contactName = String(body.contactName);
    if (body.email !== undefined) patch.email = String(body.email);
    if (body.phone !== undefined) patch.phone = String(body.phone);
    if (body.sponsorshipPackage !== undefined) patch.sponsorshipPackage = String(body.sponsorshipPackage);
    if (body.amount !== undefined) {
      const raw = Number(body.amount ?? 0) || 0;
      // Multipart sends pounds (the dialog's raw value); JSON sends pence.
      patch.amount = multipart ? Math.round(raw * 100) : raw;
    }
    if (body.paid !== undefined) patch.paid = truthy(body.paid);
    if (body.advertReceived !== undefined) patch.advertReceived = truthy(body.advertReceived);
    if (logo !== undefined) patch.logo = logo;
    if (body.website !== undefined) patch.website = String(body.website);
    if (body.notes !== undefined) patch.notes = String(body.notes);
    if (body.includeInProgramme !== undefined) patch.includeInProgramme = truthy(body.includeInProgramme);
    if (body.currentKitSponsor !== undefined) patch.currentKitSponsor = truthy(body.currentKitSponsor);
    if (body.visibility !== undefined) patch.visibility = String(body.visibility);
    const updated = (await db.update(sponsors).set(patch).where(eq(sponsors.id, row.id)).returning())[0];
    await logActivity("updated", "sponsor", row.id, updated?.businessName ?? row.businessName);
    return ok(updated);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Update failed", 500);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(sponsors).where(eq(sponsors.id, Number(id))).limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  await db.delete(sponsors).where(eq(sponsors.id, row.id));
  if (row.logo) deleteUpload(row.logo);
  await logActivity("deleted", "sponsor", row.id, row.businessName);
  return ok({ ok: true });
}
