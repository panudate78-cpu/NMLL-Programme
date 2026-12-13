import { eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { documents, photos, sponsors, stories, submissions, timelineEvents, videos } from "@/db/schema";
import type { SubmissionFile } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";
import { deleteUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

async function findSubmission(id: number) {
  const db = await getDb();
  const rows = await db.select().from(submissions).where(eq(submissions.id, id)).limit(1);
  return rows[0];
}

/** Admin: reject a submission (or edit review notes). */
export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const row = await findSubmission(Number(id));
  if (!row) return fail("Not found", 404);
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const patch: Partial<typeof submissions.$inferInsert> = {};
    if (body.status !== undefined) {
      const status = String(body.status);
      if (!["pending", "approved", "rejected"].includes(status)) return fail("Invalid status");
      patch.status = status;
      patch.reviewedAt = Math.floor(Date.now() / 1000);
    }
    if (body.reviewNotes !== undefined) patch.reviewNotes = String(body.reviewNotes);
    if (body.title !== undefined) patch.title = String(body.title);
    if (body.description !== undefined) patch.description = String(body.description);
    if (body.contributorName !== undefined) patch.contributorName = String(body.contributorName);
    if (body.year !== undefined) {
      const y = body.year === null || body.year === "" ? null : Number(body.year);
      patch.year = y && Number.isFinite(y) ? y : null;
    }
    const db = await getDb();
    const updated = (await db.update(submissions).set(patch).where(eq(submissions.id, row.id)).returning())[0];
    if (patch.status) {
      await logActivity("reviewed", "submission", row.id, `${patch.status}: ${row.title || row.type}`);
    }
    return ok(updated);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Update failed", 500);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const row = await findSubmission(Number(id));
  if (!row) return fail("Not found", 404);
  const db = await getDb();

  // Cascade: an approved submission OWNS everything approval created from
  // it — deleting the ticket must not orphan records on the dashboard or
  // in the archive. Rows that were never approved carry no links, so their
  // blocks below are all no-ops.
  const removed: string[] = [];
  if (row.resultEntity || row.timelineEventId) {
    const urls = [
      ...(Array.isArray(row.files) ? row.files.map((f: SubmissionFile) => f.url) : []),
      row.filePath,
    ].filter(Boolean);

    if (row.resultEntity === "photo" && row.resultId) {
      // Multi-file approvals created one photo per attached file — remove
      // them all (resultId is only the first).
      const byFile =
        urls.length > 0
          ? await db.select({ id: photos.id }).from(photos).where(inArray(photos.filepath, urls))
          : [];
      const ids = new Set<number>([row.resultId, ...byFile.map((r) => r.id)]);
      await db.delete(photos).where(inArray(photos.id, [...ids]));
      removed.push(`photo${ids.size > 1 ? "s" : ""} #${[...ids].join(", #")}`);
    } else if (row.resultEntity === "story" && row.resultId) {
      await db.delete(stories).where(eq(stories.id, row.resultId));
      removed.push(`story #${row.resultId}`);
    } else if (row.resultEntity === "document" && row.resultId) {
      await db.delete(documents).where(eq(documents.id, row.resultId));
      removed.push(`document #${row.resultId}`);
    } else if (row.resultEntity === "sponsor" && row.resultId) {
      await db.delete(sponsors).where(eq(sponsors.id, row.resultId));
      removed.push(`sponsor #${row.resultId}`);
    } else if (row.resultEntity === "video" && row.resultId) {
      await db.delete(videos).where(eq(videos.id, row.resultId));
      removed.push(`video #${row.resultId}`);
    }

    // Pictures extracted during the "Add to programme" review.
    const extracted = await db.delete(photos).where(eq(photos.sourceSubmissionId, row.id)).returning();
    if (extracted.length > 0) removed.push(`extracted image${extracted.length > 1 ? "s" : ""} ×${extracted.length}`);

    // The draft timeline event approval auto-created for this submission.
    if (row.timelineEventId) {
      const ev = await db
        .delete(timelineEvents)
        .where(eq(timelineEvents.id, row.timelineEventId))
        .returning();
      if (ev.length > 0) removed.push(`timeline event #${ev[0].id}`);
    }
  }

  await db.delete(submissions).where(eq(submissions.id, row.id));
  const files: SubmissionFile[] =
    Array.isArray(row.files) && row.files.length > 0
      ? row.files
      : row.filePath
        ? [{ url: row.filePath, originalFilename: "", mimeType: "", size: 0 }]
        : [];
  for (const f of files) if (f.url) deleteUpload(f.url);

  await logActivity(
    "deleted",
    "submission",
    row.id,
    `${row.status}: ${row.title || row.type}${removed.length > 0 ? ` (+ removed ${removed.join(", ")})` : ""}`,
  );
  return ok({ ok: true, removed });
}
