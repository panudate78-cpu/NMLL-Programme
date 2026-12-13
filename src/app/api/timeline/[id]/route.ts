import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { timelineEvents } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(timelineEvents).where(eq(timelineEvents.id, Number(id))).limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const year = body.year !== undefined ? Number(body.year) : row.year;
    const patch: Partial<typeof timelineEvents.$inferInsert> = {};
    if (body.title !== undefined) patch.title = String(body.title);
    if (body.description !== undefined) patch.description = String(body.description);
    if (body.month !== undefined)
      patch.month = body.month === null || body.month === "" ? null : Number(body.month);
    if (body.source !== undefined) patch.source = String(body.source);
    if (body.featured !== undefined) patch.featured = Boolean(body.featured);
    if (body.includeInProgramme !== undefined) patch.includeInProgramme = Boolean(body.includeInProgramme);
    if (body.visibility !== undefined) patch.visibility = String(body.visibility);
    if (body.year !== undefined) {
      patch.year = year;
      patch.decade = `${Math.floor(year / 10) * 10}s`;
    }
    patch.updatedAt = Math.floor(Date.now() / 1000);
    const updated = (await db.update(timelineEvents).set(patch).where(eq(timelineEvents.id, row.id)).returning())[0];
    await logActivity("updated", "timeline", row.id, updated?.title ?? "");
    return ok(updated);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Update failed", 500);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(timelineEvents).where(eq(timelineEvents.id, Number(id))).limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  await db.delete(timelineEvents).where(eq(timelineEvents.id, row.id));
  await logActivity("deleted", "timeline", row.id, `${row.year} — ${row.title}`);
  return ok({ ok: true });
}
