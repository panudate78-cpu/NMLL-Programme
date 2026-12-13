import { eq } from "drizzle-orm";
import { db } from "@/db";
import { programmePages, programmeSections } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";
import { touchProgramme } from "@/lib/programme/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ pageId: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const { pageId } = await ctx.params;
  const page = db.select().from(programmePages).where(eq(programmePages.id, Number(pageId))).get();
  if (!page) return fail("Not found", 404);
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const patch: Partial<typeof programmePages.$inferInsert> = { updatedAt: Math.floor(Date.now() / 1000) };
    if (body.title !== undefined) patch.title = String(body.title);
    if (body.subtitle !== undefined) patch.subtitle = String(body.subtitle);
    if (body.pageType !== undefined) patch.pageType = String(body.pageType);
    if (body.showPageNumber !== undefined) patch.showPageNumber = Boolean(body.showPageNumber);
    if (body.position !== undefined) patch.position = Number(body.position);
    const updated = db
      .update(programmePages)
      .set(patch)
      .where(eq(programmePages.id, page.id))
      .returning()
      .get();
    touchProgramme(page.programmeId);
    logActivity("updated", "programme-page", page.id, updated?.title ?? page.title);
    return ok(updated);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Update failed", 500);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { pageId } = await ctx.params;
  const page = db.select().from(programmePages).where(eq(programmePages.id, Number(pageId))).get();
  if (!page) return fail("Not found", 404);
  db.delete(programmeSections).where(eq(programmeSections.pageId, page.id)).run();
  db.delete(programmePages).where(eq(programmePages.id, page.id)).run();
  touchProgramme(page.programmeId);
  logActivity("deleted", "programme-page", page.id, page.title);
  return ok({ ok: true });
}
