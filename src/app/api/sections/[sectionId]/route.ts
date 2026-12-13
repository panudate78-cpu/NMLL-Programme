import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { programmePages, programmeSections } from "@/db/schema";
import { fail, ok, readJson } from "@/lib/api";
import { touchProgramme, updateSection } from "@/lib/programme/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ sectionId: string }> };

async function programmeIdForSection(sectionId: number): Promise<number | null> {
  const db = await getDb();
  const rows = await db
    .select({ programmeId: programmePages.programmeId })
    .from(programmeSections)
    .innerJoin(programmePages, eq(programmeSections.pageId, programmePages.id))
    .where(eq(programmeSections.id, sectionId))
    .limit(1);
  return rows[0]?.programmeId ?? null;
}

export async function PATCH(req: Request, ctx: Ctx) {
  const { sectionId } = await ctx.params;
  try {
    const body = await readJson<{ data?: unknown; kind?: string }>(req);
    const changed = await updateSection(Number(sectionId), {
      data: body.data,
      kind: body.kind as never,
    });
    if (!changed) return fail("Not found", 404);
    const programmeId = await programmeIdForSection(Number(sectionId));
    if (programmeId !== null) await touchProgramme(programmeId);
    return ok({ ok: true });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Update failed", 500);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { sectionId } = await ctx.params;
  const db = await getDb();
  const rows = await db
    .select()
    .from(programmeSections)
    .where(eq(programmeSections.id, Number(sectionId)))
    .limit(1);
  const section = rows[0];
  if (!section) return fail("Not found", 404);
  const programmeId = await programmeIdForSection(section.id);
  await db.delete(programmeSections).where(eq(programmeSections.id, section.id));
  if (programmeId !== null) await touchProgramme(programmeId);
  return ok({ ok: true });
}
