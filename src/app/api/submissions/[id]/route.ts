import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { submissions } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";
import { deleteUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

async function findSubmission(id: number) {
  const db = await getDb();
  const rows = await db.select().from(submissions).where(eq(submissions.id, id)).limit(1);
  return rows[0];
}

/** Admin: reject a submission (or edit review notes). */
export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const row = await findSubmission(Number(id));
  if (!row) return fail("Not found", 404);
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const patch: Partial<typeof submissions.$inferInsert> = {};
    if (body.status !== undefined) {
      const status = String(body.status);
      if (!["pending", "approved", "rejected"].includes(status)) return fail("Invalid status");
      patch.status = status;
      patch.reviewedAt = Math.floor(Date.now() / 1000);
    }
    if (body.reviewNotes !== undefined) patch.reviewNotes = String(body.reviewNotes);
    if (body.title !== undefined) patch.title = String(body.title);
    if (body.description !== undefined) patch.description = String(body.description);
    if (body.contributorName !== undefined) patch.contributorName = String(body.contributorName);
    if (body.year !== undefined) {
      const y = body.year === null || body.year === "" ? null : Number(body.year);
      patch.year = y && Number.isFinite(y) ? y : null;
    }
    const db = await getDb();
    const updated = (await db.update(submissions).set(patch).where(eq(submissions.id, row.id)).returning())[0];
    if (patch.status) {
      await logActivity("reviewed", "submission", row.id, `${patch.status}: ${row.title || row.type}`);
    }
    return ok(updated);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Update failed", 500);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const row = await findSubmission(Number(id));
  if (!row) return fail("Not found", 404);
  const db = await getDb();
  await db.delete(submissions).where(eq(submissions.id, row.id));
  if (row.filePath) deleteUpload(row.filePath);
  await logActivity("deleted", "submission", row.id, `${row.status}: ${row.title || row.type}`);
  return ok({ ok: true });
}
