import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { documents, photos, sponsors, stories, submissions, timelineEvents, videos } from "@/db/schema";
import type { SubmissionFile } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/**
 * Moderation approval: creates the matching ARCHIVE record from a pending
 * submission. The new record always starts as Admin Only — publication still
 * requires a separate, explicit visibility change (safeguarding).
 */
export async function POST(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(submissions).where(eq(submissions.id, Number(id))).limit(1);
  const sub = rows[0];
  if (!sub) return fail("Not found", 404);
  if (sub.status === "approved") return fail("Already approved", 409);
  if (sub.status === "rejected") return fail("Submission was rejected — reset it to pending first", 409);

  try {
    const body = await readJson<Record<string, unknown>>(req).catch(() => ({}) as Record<string, unknown>);
    const year = sub.year;
    let entity = "";
    let entityId: number | null = null;

    // Every file attached to this submission: the multi-file `files` array,
    // or the legacy single filePath column. Approval creates ONE archive
    // record per file (photographs and documents), so a batch of 30 photos
    // becomes 30 moderated photo records from a single queue entry.
    const files: SubmissionFile[] =
      Array.isArray(sub.files) && sub.files.length > 0
        ? sub.files
        : sub.filePath
          ? [
              {
                url: sub.filePath,
                originalFilename: sub.originalFilename ?? "",
                mimeType: sub.mimeType ?? "",
                size: 0,
              },
            ]
          : [];

    switch (sub.type) {
      case "photograph": {
        const base = sub.title || "Untitled photograph";
        for (let i = 0; i < Math.max(files.length, 1); i++) {
          const f = files[i];
          const rec = (
            await db
              .insert(photos)
              .values({
                title: files.length > 1 ? `${base} (${i + 1}/${files.length})` : base,
                year,
                decade: year ? `${Math.floor(year / 10) * 10}s` : "",
                description: sub.description,
                contributor: sub.contributorName,
                filepath: f?.url ?? "",
                originalFilename: f?.originalFilename || null,
                mimeType: f?.mimeType || null,
                visibility: "admin_only",
              })
              .returning()
          )[0];
          if (i === 0) {
            entity = "photo";
            entityId = rec.id;
          }
        }
        break;
      }
      case "programme-scan":
      case "team-sheet":
      case "newspaper":
      case "document": {
        const docType =
          sub.type === "programme-scan"
            ? "programme"
            : sub.type === "team-sheet"
              ? "team-sheet"
              : sub.type === "newspaper"
                ? "newspaper"
                : "other";
        const base = sub.title || sub.originalFilename || "Contributed document";
        for (let i = 0; i < Math.max(files.length, 1); i++) {
          const f = files[i];
          const rec = (
            await db
              .insert(documents)
              .values({
                title: files.length > 1 ? `${base} (${i + 1}/${files.length})` : base,
                year,
                documentType: docType,
                contributor: sub.contributorName,
                description: sub.description,
                filepath: f?.url ?? "",
                originalFilename: f?.originalFilename || null,
                mimeType: f?.mimeType || null,
                visibility: "admin_only",
              })
              .returning()
          )[0];
          if (i === 0) {
            entity = "document";
            entityId = rec.id;
          }
        }
        break;
      }
      case "story":
      case "memory": {
        const rec = (
          await db
            .insert(stories)
            .values({
              title: sub.title || "Shared memory",
              year,
              submittedBy: sub.contributorName,
              storyText: sub.description,
              visibility: "admin_only",
            })
            .returning()
        )[0];
        entity = "story";
        entityId = rec.id;
        break;
      }
      case "sponsor-info": {
        const rec = (
          await db
            .insert(sponsors)
            .values({
              businessName: sub.title || "Sponsor contribution",
              year,
              contactName: sub.contributorName,
              email: sub.email,
              notes: sub.description,
              visibility: "admin_only",
            })
            .returning()
        )[0];
        entity = "sponsor";
        entityId = rec.id;
        break;
      }
      case "video": {
        const rec = (
          await db
            .insert(videos)
            .values({
              title: sub.title || "Shared video",
              year,
              description: sub.description,
              url: sub.videoUrl,
              contributor: sub.contributorName,
              visibility: "admin_only",
            })
            .returning()
        )[0];
        entity = "video";
        entityId = rec.id;
        break;
      }
      case "contact":
      default: {
        // Contact messages are handled via review notes — no archive record.
        entity = "";
        entityId = null;
        break;
      }
    }

    const notes = String(body.reviewNotes ?? sub.reviewNotes ?? "");
    const updated = (
      await db
        .update(submissions)
        .set({
          status: "approved",
          reviewNotes: notes,
          resultEntity: entity,
          resultId: entityId,
          reviewedAt: Math.floor(Date.now() / 1000),
        })
        .where(eq(submissions.id, sub.id))
        .returning()
    )[0];

    // Approved with a year? Drop ONE draft timeline event per submission
    // (never per file) so both the admin timeline and the programme's decade
    // generator see it. admin_only until an admin explicitly publishes it.
    // Sponsor records and correspondence (entity "" / "sponsor") are skipped.
    let timelineEventId: number | null = null;
    if (year && entity && entity !== "sponsor") {
      const eventTitle = sub.title || "Untitled contribution";
      const decade = `${Math.floor(year / 10) * 10}s`;
      const existing = await db
        .select({ id: timelineEvents.id })
        .from(timelineEvents)
        .where(and(eq(timelineEvents.title, eventTitle), eq(timelineEvents.year, year)))
        .limit(1);
      if (existing.length === 0) {
        const ev = (
          await db
            .insert(timelineEvents)
            .values({
              title: eventTitle,
              year,
              decade,
              description: sub.description,
              visibility: "admin_only",
            })
            .returning()
        )[0];
        timelineEventId = ev.id;
      }
    }

    // Persist the link so deleting this submission can cascade to exactly
    // the draft event approval created (never a pre-existing one).
    if (timelineEventId !== null) {
      await db
        .update(submissions)
        .set({ timelineEventId })
        .where(eq(submissions.id, sub.id));
    }

    const createdCount =
      entityId === null
        ? 0
        : entity === "photo" || entity === "document"
          ? Math.max(files.length, 1)
          : 1;
    await logActivity(
      "reviewed",
      "submission",
      sub.id,
      entityId !== null
        ? `approved → ${entity} #${entityId}${createdCount > 1 ? ` (+${createdCount - 1} more)` : ""}`
        : `approved (${sub.type})`,
    );
    return ok({
      ok: true,
      submission: updated,
      resultEntity: entity,
      resultId: entityId,
      resultCount: createdCount,
      timelineEventId,
    });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Approval failed", 500);
  }
}
