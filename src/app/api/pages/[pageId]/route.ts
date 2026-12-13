import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { programmePages, programmeSections } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";
import { touchProgramme } from "@/lib/programme/store";
import { pageTypeMeta, type PageType } from "@/lib/programme/sections";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ pageId: string }> };

async function findPage(pageId: number) {
  const db = await getDb();
  const rows = await db.select().from(programmePages).where(eq(programmePages.id, pageId)).limit(1);
  return rows[0];
}

export async function PATCH(req: Request, ctx: Ctx) {
  const { pageId } = await ctx.params;
  const page = await findPage(Number(pageId));
  if (!page) return fail("Not found", 404);
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const patch: Partial<typeof programmePages.$inferInsert> = { updatedAt: Math.floor(Date.now() / 1000) };
    if (body.title !== undefined) patch.title = String(body.title);
    if (body.subtitle !== undefined) patch.subtitle = String(body.subtitle);
    if (body.pageType !== undefined) {
      patch.pageType = String(body.pageType);
      const meta = pageTypeMeta(String(body.pageType) as PageType);
      if (meta.label && !page.title.trim()) patch.title = meta.label;
    }
    if (body.generatedFrom !== undefined) patch.generatedFrom = String(body.generatedFrom);
    if (body.showPageNumber !== undefined) patch.showPageNumber = Boolean(body.showPageNumber);
    if (body.position !== undefined) patch.position = Number(body.position) || 0;
    const db = await getDb();
    const updated = (await db.update(programmePages).set(patch).where(eq(programmePages.id, page.id)).returning())[0];
    await touchProgramme(page.programmeId);
    await logActivity("updated", "page", page.id, updated?.title ?? page.title);
    return ok(updated);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Update failed", 500);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { pageId } = await ctx.params;
  const page = await findPage(Number(pageId));
  if (!page) return fail("Not found", 404);
  const db = await getDb();
  await db.delete(programmeSections).where(eq(programmeSections.pageId, page.id));
  await db.delete(programmePages).where(eq(programmePages.id, page.id));
  await touchProgramme(page.programmeId);
  await logActivity("deleted", "page", page.id, page.title || page.pageType);
  return ok({ ok: true });
}
