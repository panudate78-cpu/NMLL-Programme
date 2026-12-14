import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { rsvpInterest } from "@/db/schema";
import { fail, logActivity, ok } from "@/lib/api";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db
    .select()
    .from(rsvpInterest)
    .where(eq(rsvpInterest.id, Number(id)))
    .limit(1);
  const row = rows[0];
  if (!row) return fail("Not found", 404);
  try {
    await db.delete(rsvpInterest).where(eq(rsvpInterest.id, row.id));
    await logActivity("deleted", "rsvp", row.id, row.email);
    return ok({ deleted: true });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Delete failed", 500);
  }
}
