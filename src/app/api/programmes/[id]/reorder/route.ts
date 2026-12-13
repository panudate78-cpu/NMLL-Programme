import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { programmes } from "@/db/schema";
import { fail, ok, readJson } from "@/lib/api";
import { reorderPages } from "@/lib/programme/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(programmes).where(eq(programmes.id, Number(id))).limit(1);
  const programme = rows[0];
  if (!programme) return fail("Not found", 404);
  try {
    const body = await readJson<{ pageIds?: number[] }>(req);
    if (!Array.isArray(body.pageIds)) return fail("pageIds array required");
    await reorderPages(programme.id, body.pageIds);
    return ok({ ok: true });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Reorder failed", 500);
  }
}
