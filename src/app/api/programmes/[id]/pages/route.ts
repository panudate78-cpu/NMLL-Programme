import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { programmes } from "@/db/schema";
import { fail, ok, readJson } from "@/lib/api";
import { addPage, addSection, touchProgramme } from "@/lib/programme/store";
import { defaultSection, pageTypeMeta, type PageType } from "@/lib/programme/sections";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(programmes).where(eq(programmes.id, Number(id))).limit(1);
  const programme = rows[0];
  if (!programme) return fail("Not found", 404);

  try {
    const body = await readJson<{ pageType?: string; title?: string; subtitle?: string; position?: number }>(req);
    const pageType = (body.pageType ?? "feature") as PageType;
    const meta = pageTypeMeta(pageType);
    const page = await addPage({
      programmeId: programme.id,
      pageType: meta.type,
      title: body.title ?? meta.label,
      subtitle: body.subtitle ?? "",
      position: body.position,
    });
    // Seed the page with sensible starter sections for its type.
    const starters = meta.sections.slice(0, 2);
    for (const [i, kind] of starters.entries()) {
      await addSection(page.id, defaultSection(kind), i);
    }
    await touchProgramme(programme.id);
    return ok(page, 201);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Failed to add page", 500);
  }
}
