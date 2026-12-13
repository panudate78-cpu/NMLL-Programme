import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { programmePages, programmes } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";
import { getPages } from "@/lib/programme/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

async function findProgramme(id: number) {
  const db = await getDb();
  const rows = await db.select().from(programmes).where(eq(programmes.id, id)).limit(1);
  return rows[0];
}

export async function GET(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const programme = await findProgramme(Number(id));
  if (!programme) return fail("Not found", 404);
  return ok({ ...programme, pages: await getPages(programme.id) });
}

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const programme = await findProgramme(Number(id));
  if (!programme) return fail("Not found", 404);
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const patch: Partial<typeof programmes.$inferInsert> = {};
    if (body.title !== undefined) patch.title = String(body.title);
    if (body.subtitle !== undefined) patch.subtitle = String(body.subtitle);
    if (body.year !== undefined) patch.year = Number(body.year) || programme.year;
    if (body.edition !== undefined) patch.edition = String(body.edition);
    if (body.status !== undefined) patch.status = String(body.status);
    patch.updatedAt = Math.floor(Date.now() / 1000);
    const db = await getDb();
    const updated = (await db.update(programmes).set(patch).where(eq(programmes.id, programme.id)).returning())[0];
    await logActivity("updated", "programme", programme.id, updated?.title ?? programme.title);
    return ok(updated);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Update failed", 500);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const programme = await findProgramme(Number(id));
  if (!programme) return fail("Not found", 404);
  const db = await getDb();
  await db.delete(programmePages).where(eq(programmePages.programmeId, programme.id));
  await db.delete(programmes).where(eq(programmes.id, programme.id));
  await logActivity("deleted", "programme", programme.id, programme.title);
  return ok({ ok: true });
}
