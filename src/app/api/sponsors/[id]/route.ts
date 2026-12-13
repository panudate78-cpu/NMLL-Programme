import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { sponsors } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(sponsors).where(eq(sponsors.id, Number(id))).limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const patch: Partial<typeof sponsors.$inferInsert> = { updatedAt: Math.floor(Date.now() / 1000) };
    if (body.businessName !== undefined) patch.businessName = String(body.businessName);
    if (body.contactName !== undefined) patch.contactName = String(body.contactName);
    if (body.email !== undefined) patch.email = String(body.email);
    if (body.phone !== undefined) patch.phone = String(body.phone);
    if (body.sponsorshipPackage !== undefined) patch.sponsorshipPackage = String(body.sponsorshipPackage);
    if (body.amount !== undefined) patch.amount = Number(body.amount) || 0;
    if (body.paid !== undefined) patch.paid = Boolean(body.paid);
    if (body.advertReceived !== undefined) patch.advertReceived = Boolean(body.advertReceived);
    if (body.logo !== undefined) patch.logo = String(body.logo);
    if (body.website !== undefined) patch.website = String(body.website);
    if (body.notes !== undefined) patch.notes = String(body.notes);
    if (body.includeInProgramme !== undefined) patch.includeInProgramme = Boolean(body.includeInProgramme);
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
  await logActivity("deleted", "sponsor", row.id, row.businessName);
  return ok({ ok: true });
}
