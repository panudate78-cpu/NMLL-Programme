import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { programmePages, programmeSections } from "@/db/schema";
import { fail, ok, readJson } from "@/lib/api";
import { addSection, touchProgramme } from "@/lib/programme/store";
import { defaultSection } from "@/lib/programme/sections";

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
    const body = await readJson<{ kind?: string; position?: number; data?: unknown }>(req);
    const kind = (body.kind ?? "text") as Parameters<typeof defaultSection>[0];
    const section = defaultSection(kind);
    if (body.data && typeof body.data === "object") {
      section.data = { ...(section.data as object), ...(body.data as object) };
    }
    await addSection(page.id, section, body.position);
    await touchProgramme(page.programmeId);
    return ok({ ok: true, kind: section.kind }, 201);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Failed to add section", 500);
  }
}

export async function GET(_req: Request, ctx: Ctx) {
  const { pageId } = await ctx.params;
  const db = await getDb();
  const rows = await db
    .select()
    .from(programmeSections)
    .where(eq(programmeSections.pageId, Number(pageId)));
  return ok(rows);
}
