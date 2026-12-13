import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { submissions, type SubmissionFile } from "@/db/schema";
import { fail, logActivity, ok } from "@/lib/api";
import { parseStoredFiles, saveUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES = new Set([
  "photograph",
  "programme-scan",
  "team-sheet",
  "story",
  "memory",
  "newspaper",
  "document",
  "sponsor-info",
  "video",
  "contact",
  "sponsor-enquiry",
]);

/**
 * Public contribution intake. Accepts multipart form data (optional file) and
 * always creates a PENDING submission — nothing ever becomes an archive
 * record or appears publicly without admin approval.
 */
export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const type = String(form.get("type") ?? "document");
    if (!ALLOWED_TYPES.has(type)) return fail("Unknown contribution type");

    const contributorName = String(form.get("contributorName") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const title = String(form.get("title") ?? "").trim();
    const description = String(form.get("description") ?? "").trim();
    const videoUrl = String(form.get("videoUrl") ?? "").trim();
    const yearRaw = String(form.get("year") ?? "").trim();
    const year = yearRaw ? Number(yearRaw) : null;
    const permissionGranted =
      form.get("permissionGranted") === "true" || form.get("permissionGranted") === "on";

    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return fail("A valid email address is required");
    }
    // Contributions must include consent for use in online or physical
    // publications. Contact messages and sponsorship enquiries are
    // correspondence only — they never become archive content.
    if (type !== "contact" && type !== "sponsor-enquiry" && !permissionGranted) {
      return fail(
        "Please grant permission for your submission to be used in NMLL publications",
      );
    }
    if (type === "video") {
      if (!videoUrl || !/^https?:\/\//i.test(videoUrl)) {
        return fail("Please paste a valid external video URL (YouTube, Google Drive or OneDrive)");
      }
    } else if (!title && !description) {
      return fail("Please give your contribution a title or description");
    }

    // Files arrive one of two ways: client-side direct uploads to Vercel Blob
    // (`files` JSON — many at once, bytes never touch the server), or the
    // legacy single `file` part (local development / storage not configured).
    // Repeated `file` parts are supported so the Contribute form's
    // direct-send fallback can carry a whole batch (under the 4.5 MB
    // request cap) when client-side storage is unavailable.
    const fileParts = form.getAll("file").filter((f): f is File => f instanceof File && f.size > 0);
    const filesJson = String(form.get("files") ?? "").trim();
    let saved: Awaited<ReturnType<typeof saveUpload>> | null = null;
    let stored: SubmissionFile[] = [];
    if (type === "video" && (filesJson || fileParts.length > 0)) {
      // Guard: no video files ever enter the system — links only.
      return fail("Video contributions must be a link — video files are not accepted");
    }
    if (filesJson) {
      stored = parseStoredFiles(filesJson);
    } else if (fileParts.length > 0) {
      for (const f of fileParts) {
        if (f.type.startsWith("video/")) {
          return fail("Video contributions must be a link — video files are not accepted");
        }
      }
      for (const f of fileParts) {
        const s = await saveUpload(f, "submissions");
        if (!saved) saved = s;
        stored.push({
          url: s.filename,
          originalFilename: s.originalFilename,
          mimeType: s.mimeType,
          size: s.size,
        });
      }
    }
    if (type !== "video" && stored.length === 0 && !description && !title) {
      return fail("Please attach a file or describe your contribution");
    }

    const db = await getDb();
    const inserted = (
      await db
        .insert(submissions)
        .values({
          type,
          contributorName,
          email,
          year: year && Number.isFinite(year) ? year : null,
          title:
            title ||
            (saved
              ? saved.originalFilename
              : type === "contact"
                ? "Contact message"
                : type === "sponsor-enquiry"
                  ? "Sponsorship enquiry"
                  : ""),
          description,
          phone,
          filePath: stored[0]?.url ?? "",
          originalFilename: stored[0]?.originalFilename ?? null,
          mimeType: stored[0]?.mimeType ?? null,
          files: stored,
          videoUrl: type === "video" ? videoUrl : "",
          permissionGranted:
            type === "contact" || type === "sponsor-enquiry" ? false : permissionGranted,
          status: "pending",
        })
        .returning()
    )[0];

    await logActivity("created", "submission", inserted.id, `${type}: ${inserted.title || contributorName}`);
    // Never echo back more than an acknowledgement.
    return ok({ ok: true, id: inserted.id }, 201);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Submission failed", 500);
  }
}

/** Admin: list submissions for the moderation queue. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const status = url.searchParams.get("status");
  const db = await getDb();
  const rows = await db
    .select()
    .from(submissions)
    .where(status ? eq(submissions.status, status) : undefined)
    .orderBy(desc(submissions.createdAt));
  return ok(rows);
}
