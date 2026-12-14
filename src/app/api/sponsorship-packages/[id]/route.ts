import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { sponsorshipPackages } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db
    .select()
    .from(sponsorshipPackages)
    .where(eq(sponsorshipPackages.id, Number(id)))
    .limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const nextPrice =
      body.price !== undefined
        ? Math.max(0, Math.round(Number(body.price) || 0))
        : row.price;
    const willBePublished = body.published === true || (body.published === undefined && row.published === 1);
    if (willBePublished && nextPrice <= 0) return fail("Set a price before publishing this package");
    const patch: Partial<typeof sponsorshipPackages.$inferInsert> = {};
    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (!name) return fail("Name is required");
      patch.name = name;
    }
    if (body.price !== undefined) patch.price = Math.max(0, Math.round(Number(body.price) || 0));
    if (body.benefits !== undefined) patch.benefits = String(body.benefits);
    if (body.published !== undefined) patch.published = body.published === true ? 1 : 0;
    if (body.sortOrder !== undefined) patch.sortOrder = Number(body.sortOrder) || 0;
    patch.updatedAt = Math.floor(Date.now() / 1000);
    const updated = (
      await db.update(sponsorshipPackages).set(patch).where(eq(sponsorshipPackages.id, row.id)).returning()
    )[0];
    await logActivity("updated", "sponsor", row.id, `${updated?.name ?? ""} package`);
    return ok(updated);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Update failed", 500);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db
    .select()
    .from(sponsorshipPackages)
    .where(eq(sponsorshipPackages.id, Number(id)))
    .limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  try {
    await db.delete(sponsorshipPackages).where(eq(sponsorshipPackages.id, row.id));
    await logActivity("deleted", "sponsor", row.id, `${row.name} package`);
    return ok({ deleted: true });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Delete failed", 500);
  }
}
