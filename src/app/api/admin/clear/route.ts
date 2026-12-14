import { getDb } from "@/db";
import {
  documents,
  people,
  photos,
  programmes,
  sponsors,
  stories,
  submissions,
  timelineEvents,
  videos,
} from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";
import { deleteUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

/**
 * One-click "clear test data": removes EVERY archive record, programme
 * (pages + sections cascade via FK) and submission — the activity log is
 * kept. Gated behind the admin proxy AND a typed `CLEAR` confirmation.
 *
 * Built for the pre-collection phase, when everything in the database is
 * test material and orphaned records (deleted before the cascade fix)
 * have no ticket left to delete from.
 */
export async function POST(req: Request) {
  const body = await readJson<Record<string, unknown>>(req).catch(() => ({} as Record<string, unknown>));
  if (String(body.confirm ?? "") !== "CLEAR") {
    return fail('Type CLEAR to confirm — this permanently deletes every archive record, programme and submission', 400);
  }

  try {
    const db = await getDb();

    // Collect stored files first so they can be removed with the records.
    const files: string[] = [];
    for (const r of await db.select({ filepath: photos.filepath }).from(photos)) {
      if (r.filepath) files.push(r.filepath);
    }
    for (const r of await db.select({ filepath: documents.filepath }).from(documents)) {
      if (r.filepath) files.push(r.filepath);
    }
    for (const r of await db.select({ logo: sponsors.logo }).from(sponsors)) {
      if (r.logo) files.push(r.logo);
    }
    for (const r of await db.select({ filePath: submissions.filePath, files: submissions.files }).from(submissions)) {
      if (r.filePath) files.push(r.filePath);
      if (Array.isArray(r.files)) {
        for (const f of r.files) if (f && f.url) files.push(f.url);
      }
    }

    // programme pages + sections cascade from programmes (ON DELETE cascade).
    const counts = {
      programmes: (await db.delete(programmes).returning()).length,
      submissions: (await db.delete(submissions).returning()).length,
      photos: (await db.delete(photos).returning()).length,
      documents: (await db.delete(documents).returning()).length,
      stories: (await db.delete(stories).returning()).length,
      people: (await db.delete(people).returning()).length,
      sponsors: (await db.delete(sponsors).returning()).length,
      videos: (await db.delete(videos).returning()).length,
      timeline: (await db.delete(timelineEvents).returning()).length,
    };

    for (const f of files) deleteUpload(f); // fire-and-forget, dual blob/local

    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    await logActivity(
      "deleted",
      "archive",
      null,
      `cleared all test data — ${total} record${total === 1 ? "" : "s"}${files.length ? `, ${files.length} file${files.length === 1 ? "" : "s"}` : ""}`,
    );

    return ok({ ok: true, counts, total, files: files.length });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Clear failed", 500);
  }
}
