import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { stories } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(stories).where(eq(stories.id, Number(id))).limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const patch: Partial<typeof stories.$inferInsert> = { updatedAt: Math.floor(Date.now() / 1000) };
    if (body.title !== undefined) patch.title = String(body.title);
    if (body.submittedBy !== undefined) patch.submittedBy = String(body.submittedBy);
    if (body.storyText !== undefined) patch.storyText = String(body.storyText);
    if (body.year !== undefined) {
      const y = body.year === null || body.year === "" ? null : Number(body.year);
      patch.year = y && Number.isFinite(y) ? y : null;
    }
    if (body.featured !== undefined) patch.featured = Boolean(body.featured);
    if (body.includeInProgramme !== undefined) patch.includeInProgramme = Boolean(body.includeInProgramme);
    if (body.visibility !== undefined) patch.visibility = String(body.visibility);
    const updated = (await db.update(stories).set(patch).where(eq(stories.id, row.id)).returning())[0];
    await logActivity("updated", "story", row.id, updated?.title ?? row.title);
    return ok(updated);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Update failed", 500);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(stories).where(eq(stories.id, Number(id))).limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  await db.delete(stories).where(eq(stories.id, row.id));
  await logActivity("deleted", "story", row.id, row.title);
  return ok({ ok: true });
}
