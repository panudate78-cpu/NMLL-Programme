import { eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { documents, photos, sponsors, stories, submissions } from "@/db/schema";
import { fail, logActivity, ok } from "@/lib/api";
import { saveUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

/** Contribution types that can join the programme. Documents are formatted
 * to images first — the programme renders pictures, never raw PDFs. */
const DOCUMENT_TYPES = new Set(["programme-scan", "team-sheet", "newspaper", "document"]);
const ELIGIBLE = new Set([...DOCUMENT_TYPES, "photograph", "story", "memory", "sponsor-info"]);

/**
 * Second review: an admin adds an APPROVED contribution to the programme.
 *
 * - Photographs  → existing photo record(s) flagged for the programme, with
 *                  the supplied story replacing the caption (the programme's
 *                  photo-grid prints `description` as the caption).
 * - Documents    → each selected page/image becomes a NEW photo record
 *                  (formatted to pictures, story as caption); the source
 *                  document is flagged on the shelf too.
 * - Stories      → story record flagged, story text updated if edited.
 * - Sponsors     → sponsor record flagged.
 *
 * Marks the submission with `programmeAddedAt` so the queue can show the
 * two reviewals separately: approved → in programme.
 */
export async function POST(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(submissions).where(eq(submissions.id, Number(id))).limit(1);
  const sub = rows[0];
  if (!sub) return fail("Not found", 404);
  if (sub.status !== "approved") return fail("Approve this submission into the archive first", 409);
  if (!ELIGIBLE.has(sub.type)) return fail("This contribution type cannot be added to the programme", 400);

  try {
    const fd = await req.formData().catch(() => null);
    if (!fd) return fail("Expected form data", 400);
    const story = String(fd.get("story") ?? "").trim();

    let createdPhotos = 0;

    if (DOCUMENT_TYPES.has(sub.type)) {
      const parts = fd.getAll("file").filter((f): f is File => f instanceof File && f.size > 0);
      if (parts.length === 0) {
        return fail("Select at least one page or image — documents join the programme as pictures", 400);
      }
      for (const f of parts) {
        const saved = await saveUpload(f, "photos");
        const rec = (
          await db
            .insert(photos)
            .values({
              title: sub.title || "Document excerpt",
              year: sub.year,
              decade: sub.year ? `${Math.floor(sub.year / 10) * 10}s` : "",
              description: story,
              contributor: sub.contributorName,
              filepath: saved.filename,
              originalFilename: saved.originalFilename,
              mimeType: saved.mimeType,
              includeInProgramme: true,
              sourceSubmissionId: sub.id,
              visibility: "admin_only",
            })
            .returning()
        )[0];
        if (rec) createdPhotos += 1;
      }
      // The source document joins the Programme Assets shelf as well.
      if (sub.resultEntity === "document" && sub.resultId) {
        await db
          .update(documents)
          .set({ includeInProgramme: true })
          .where(eq(documents.id, sub.resultId));
      }
    } else if (sub.type === "photograph") {
      // Multi-file approvals created one photo record per attached file —
      // flag them all by matching the stored paths back to the submission.
      const urls = [
        ...(Array.isArray(sub.files) ? sub.files.map((f) => f.url) : []),
        sub.filePath,
      ].filter(Boolean);
      const byFile =
        urls.length > 0
          ? await db.select({ id: photos.id }).from(photos).where(inArray(photos.filepath, urls))
          : [];
      const ids =
        byFile.length > 0
          ? byFile.map((r) => r.id)
          : sub.resultEntity === "photo" && sub.resultId
            ? [sub.resultId]
            : [];
      if (ids.length === 0) return fail("Archive photo record not found — approve first", 409);
      await db
        .update(photos)
        .set({
          includeInProgramme: true,
          ...(story ? { description: story } : {}),
        })
        .where(inArray(photos.id, ids));
    } else if (sub.type === "story" || sub.type === "memory") {
      if (sub.resultEntity !== "story" || !sub.resultId) {
        return fail("Archive story record not found — approve first", 409);
      }
      await db
        .update(stories)
        .set({
          includeInProgramme: true,
          ...(story ? { storyText: story } : {}),
        })
        .where(eq(stories.id, sub.resultId));
    } else if (sub.type === "sponsor-info") {
      if (sub.resultEntity !== "sponsor" || !sub.resultId) {
        return fail("Archive sponsor record not found — approve first", 409);
      }
      await db
        .update(sponsors)
        .set({ includeInProgramme: true })
        .where(eq(sponsors.id, sub.resultId));
    }

    const updated = (
      await db
        .update(submissions)
        .set({ programmeAddedAt: Math.floor(Date.now() / 1000) })
        .where(eq(submissions.id, sub.id))
        .returning()
    )[0];

    await logActivity(
      "added",
      "submission",
      sub.id,
      createdPhotos > 0
        ? `${sub.type} → programme (+${createdPhotos} image${createdPhotos > 1 ? "s" : ""})`
        : `${sub.type} → programme`,
    );

    return ok({ ok: true, submission: updated, createdPhotos });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Could not add to programme", 500);
  }
}
