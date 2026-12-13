import { eq } from "drizzle-orm";
import { db } from "@/db";
import { programmeSections } from "@/db/schema";
import { fail, ok, readJson } from "@/lib/api";
import { updateSection } from "@/lib/programme/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ sectionId: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { sectionId } = await ctx.params;
  const row = db
    .select()
    .from(programmeSections)
    .where(eq(programmeSections.id, Number(sectionId)))
    .get();
  if (!row) return fail("Not found", 404);
  try {
    const body = await readJson<{ data?: unknown; position?: number }>(req);
    const found = updateSection(row.id, body);
    if (!found) return fail("Update failed", 500);
    const updated = db
      .select()
      .from(programmeSections)
      .where(eq(programmeSections.id, row.id))
      .get();
    return ok(updated);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Update failed", 500);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { sectionId } = await ctx.params;
  const row = db
    .select()
    .from(programmeSections)
    .where(eq(programmeSections.id, Number(sectionId)))
    .get();
  if (!row) return fail("Not found", 404);
  db.delete(programmeSections).where(eq(programmeSections.id, row.id)).run();
  return ok({ ok: true });
}
