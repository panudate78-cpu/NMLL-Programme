import { eq } from "drizzle-orm";
import { db } from "@/db";
import { programmePages } from "@/db/schema";
import { fail, ok, readJson } from "@/lib/api";
import { addSection } from "@/lib/programme/store";
import { defaultSection, type SectionKind } from "@/lib/programme/sections";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ pageId: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const { pageId } = await ctx.params;
  const page = db.select().from(programmePages).where(eq(programmePages.id, Number(pageId))).get();
  if (!page) return fail("Not found", 404);
  try {
    const body = await readJson<{ kind?: SectionKind; data?: unknown }>(req);
    const kind = body.kind;
    if (!kind) return fail("Section kind required");
    const section = body.data
      ? ({ kind, data: body.data } as never)
      : defaultSection(kind);
    addSection(page.id, section);
    return ok(section, 201);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Failed to add section", 500);
  }
}
