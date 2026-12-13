import { desc } from "drizzle-orm";
import { db } from "@/db";
import { stories } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = db.select().from(stories).orderBy(desc(stories.year), desc(stories.createdAt)).all();
  return ok(rows);
}

export async function POST(req: Request) {
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const title = String(body.title ?? "").trim();
    if (!title) return fail("Title is required");
    const yearRaw = body.year === null || body.year === undefined || body.year === "" ? null : Number(body.year);
    const inserted = db
      .insert(stories)
      .values({
        title,
        year: yearRaw && Number.isFinite(yearRaw) ? yearRaw : null,
        submittedBy: String(body.submittedBy ?? ""),
        storyText: String(body.storyText ?? ""),
        featured: Boolean(body.featured),
        includeInProgramme: Boolean(body.includeInProgramme),
      })
      .returning()
      .get();
    logActivity("created", "story", inserted.id, inserted.title);
    return ok(inserted, 201);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Failed to create story", 500);
  }
}
