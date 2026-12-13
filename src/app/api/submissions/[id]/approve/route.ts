import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { documents, photos, sponsors, stories, submissions, videos } from "@/db/schema";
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

    switch (sub.type) {
      case "photograph": {
        const rec = (
          await db
            .insert(photos)
            .values({
              title: sub.title || "Untitled photograph",
              year,
              decade: year ? `${Math.floor(year / 10) * 10}s` : "",
              description: sub.description,
              contributor: sub.contributorName,
              filepath: sub.filePath,
              originalFilename: sub.originalFilename,
              mimeType: sub.mimeType,
              visibility: "admin_only",
            })
            .returning()
        )[0];
        entity = "photo";
        entityId = rec.id;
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
        const rec = (
          await db
            .insert(documents)
            .values({
              title: sub.title || sub.originalFilename || "Contributed document",
              year,
              documentType: docType,
              contributor: sub.contributorName,
              description: sub.description,
              filepath: sub.filePath,
              originalFilename: sub.originalFilename,
              mimeType: sub.mimeType,
              visibility: "admin_only",
            })
            .returning()
        )[0];
        entity = "document";
        entityId = rec.id;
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

    await logActivity(
      "reviewed",
      "submission",
      sub.id,
      entityId !== null ? `approved → ${entity} #${entityId}` : `approved (${sub.type})`,
    );
    return ok({ ok: true, submission: updated, resultEntity: entity, resultId: entityId });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Approval failed", 500);
  }
}
