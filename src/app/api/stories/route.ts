import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { stories } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await getDb();
  const rows = await db.select().from(stories).orderBy(desc(stories.year), desc(stories.createdAt));
  return ok(rows);
}

export async function POST(req: Request) {
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const title = String(body.title ?? "").trim();
    if (!title) return fail("Title is required");
    const yearRaw = body.year === null || body.year === undefined || body.year === "" ? null : Number(body.year);
    const db = await getDb();
    const inserted = (
      await db
        .insert(stories)
        .values({
          title,
          year: yearRaw && Number.isFinite(yearRaw) ? yearRaw : null,
          submittedBy: String(body.submittedBy ?? ""),
          storyText: String(body.storyText ?? ""),
          featured: Boolean(body.featured),
          includeInProgramme: Boolean(body.includeInProgramme),
          visibility: String(body.visibility ?? "admin_only"),
        })
        .returning()
    )[0];
    await logActivity("created", "story", inserted.id, inserted.title);
    return ok(inserted, 201);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Failed to create story", 500);
  }
}
