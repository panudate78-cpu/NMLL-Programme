import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { programmePages } from "@/db/schema";
import { fail, ok, readJson } from "@/lib/api";
import { reorderSections } from "@/lib/programme/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ pageId: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const { pageId } = await ctx.params;
  const db = await getDb();
  const pageRows = await db
    .select()
    .from(programmePages)
    .where(eq(programmePages.id, Number(pageId)))
    .limit(1);
  const page = pageRows[0];
  if (!page) return fail("Not found", 404);
  try {
    const body = await readJson<{ sectionIds?: number[] }>(req);
    if (!Array.isArray(body.sectionIds)) return fail("sectionIds array required");
    await reorderSections(page.id, body.sectionIds);
    return ok({ ok: true });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Reorder failed", 500);
  }
}
