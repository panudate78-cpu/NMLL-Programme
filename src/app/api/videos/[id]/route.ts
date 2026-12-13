import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { videos } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(videos).where(eq(videos.id, Number(id))).limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const patch: Partial<typeof videos.$inferInsert> = { updatedAt: Math.floor(Date.now() / 1000) };
    if (body.title !== undefined) patch.title = String(body.title);
    if (body.description !== undefined) patch.description = String(body.description);
    if (body.contributor !== undefined) patch.contributor = String(body.contributor);
    if (body.visibility !== undefined) patch.visibility = String(body.visibility);
    if (body.url !== undefined) {
      const url = String(body.url).trim();
      if (!url || !/^https?:\/\//i.test(url)) return fail("A valid external URL is required");
      patch.url = url;
    }
    if (body.year !== undefined) {
      const y = body.year === null || body.year === "" ? null : Number(body.year);
      patch.year = y && Number.isFinite(y) ? y : null;
    }
    const updated = (await db.update(videos).set(patch).where(eq(videos.id, row.id)).returning())[0];
    await logActivity("updated", "video", row.id, updated?.title ?? row.title);
    return ok(updated);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Update failed", 500);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(videos).where(eq(videos.id, Number(id))).limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  await db.delete(videos).where(eq(videos.id, row.id));
  await logActivity("deleted", "video", row.id, row.title);
  return ok({ ok: true });
}
