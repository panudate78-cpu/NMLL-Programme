import { eq } from "drizzle-orm";
import { db } from "@/db";
import { programmePages } from "@/db/schema";
import { fail, ok, readJson } from "@/lib/api";
import { reorderSections } from "@/lib/programme/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ pageId: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const { pageId } = await ctx.params;
  const page = db.select().from(programmePages).where(eq(programmePages.id, Number(pageId))).get();
  if (!page) return fail("Not found", 404);
  try {
    const body = await readJson<{ sectionIds?: number[] }>(req);
    if (!Array.isArray(body.sectionIds)) return fail("sectionIds array required");
    reorderSections(page.id, body.sectionIds);
    return ok({ ok: true });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Reorder failed", 500);
  }
}
