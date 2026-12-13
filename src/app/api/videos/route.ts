import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { videos } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await getDb();
  const rows = await db.select().from(videos).orderBy(desc(videos.year), desc(videos.createdAt));
  return ok(rows);
}

/** Videos are external links only — no file upload is ever accepted here. */
export async function POST(req: Request) {
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const title = String(body.title ?? "").trim();
    const url = String(body.url ?? "").trim();
    if (!title) return fail("Title is required");
    if (!url || !/^https?:\/\//i.test(url)) return fail("A valid external URL is required");
    const yearRaw = body.year === null || body.year === undefined || body.year === "" ? null : Number(body.year);
    const db = await getDb();
    const inserted = (
      await db
        .insert(videos)
        .values({
          title,
          year: yearRaw && Number.isFinite(yearRaw) ? yearRaw : null,
          description: String(body.description ?? ""),
          url,
          contributor: String(body.contributor ?? ""),
          visibility: String(body.visibility ?? "admin_only"),
        })
        .returning()
    )[0];
    await logActivity("created", "video", inserted.id, inserted.title);
    return ok(inserted, 201);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Failed to add video link", 500);
  }
}
