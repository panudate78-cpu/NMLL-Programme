import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { people } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(people).where(eq(people.id, Number(id))).limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const patch: Partial<typeof people.$inferInsert> = { updatedAt: Math.floor(Date.now() / 1000) };
    if (body.firstName !== undefined) patch.firstName = String(body.firstName);
    if (body.lastName !== undefined) patch.lastName = String(body.lastName);
    if (body.yearsInvolved !== undefined) patch.yearsInvolved = String(body.yearsInvolved);
    if (body.role !== undefined) patch.role = String(body.role);
    if (body.notes !== undefined) patch.notes = String(body.notes);
    if (body.includeInProgramme !== undefined) patch.includeInProgramme = Boolean(body.includeInProgramme);
    if (body.visibility !== undefined) patch.visibility = String(body.visibility);
    const updated = (await db.update(people).set(patch).where(eq(people.id, row.id)).returning())[0];
    await logActivity(
      "updated",
      "person",
      row.id,
      `${updated?.firstName ?? row.firstName} ${updated?.lastName ?? row.lastName}`.trim(),
    );
    return ok(updated);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Update failed", 500);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(people).where(eq(people.id, Number(id))).limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  await db.delete(people).where(eq(people.id, row.id));
  await logActivity("deleted", "person", row.id, `${row.firstName} ${row.lastName}`.trim());
  return ok({ ok: true });
}
