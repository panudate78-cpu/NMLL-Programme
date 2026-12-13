import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { programmes } from "@/db/schema";
import { fail, ok, readJson } from "@/lib/api";
import { runGeneration, type GenerateRequest } from "@/lib/programme/generate";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(programmes).where(eq(programmes.id, Number(id))).limit(1);
  const programme = rows[0];
  if (!programme) return fail("Not found", 404);
  try {
    const body = await readJson<GenerateRequest>(req);
    if (!body || typeof body.kind !== "string") return fail("Missing generation kind");
    const result = await runGeneration(programme.id, body);
    return ok(result);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Generation failed", 500);
  }
}
