import { getDb } from "@/db";
import { timelineEvents } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await getDb();
  const rows = await db.select().from(timelineEvents).orderBy(timelineEvents.year, timelineEvents.month);
  return ok(rows);
}

export async function POST(req: Request) {
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const year = Number(body.year);
    if (!Number.isFinite(year)) return fail("Year is required");
    const title = String(body.title ?? "").trim();
    if (!title) return fail("Title is required");
    const month = body.month === null || body.month === undefined || body.month === "" ? null : Number(body.month);
    const decade = `${Math.floor(year / 10) * 10}s`;
    const db = await getDb();
    const inserted = (
      await db
        .insert(timelineEvents)
        .values({
          year,
          month: Number.isFinite(month as number) ? (month as number) : null,
          title,
          description: String(body.description ?? ""),
          decade,
          source: String(body.source ?? ""),
          featured: Boolean(body.featured),
          includeInProgramme: Boolean(body.includeInProgramme),
          visibility: String(body.visibility ?? "admin_only"),
        })
        .returning()
    )[0];
    await logActivity("created", "timeline", inserted.id, `${year} — ${title}`);
    return ok(inserted, 201);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Failed to create event", 500);
  }
}
