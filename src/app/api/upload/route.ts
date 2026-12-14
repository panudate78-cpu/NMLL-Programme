import { handleUpload } from "@vercel/blob/client";

export const dynamic = "force-dynamic";

/** Content types contributors may send (mirrors the Contribute form accept list). */
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  // iPhone's default formats — the client MIME map already supports them,
  // so the token must too or those uploads get rejected.
  "image/heic",
  "image/heif",
  "application/pdf",
  "text/plain",
  "text/csv",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

const MAX_BYTES = 50 * 1024 * 1024; // 50 MB per file

/**
 * Token exchange for client-side uploads: the browser sends file bytes
 * straight to Vercel Blob (no 4.5 MB function-body limit, persistent
 * storage), and this route only issues the short-lived upload token.
 *
 * POST is public (part of the contribution intake, like POST /api/submissions).
 * GET reports availability and stays behind the admin gate.
 */
export async function POST(req: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json({ error: "File storage is not configured" }, { status: 503 });
  }
  try {
    const body = await req.json();
    const result = await handleUpload({
      request: req,
      body,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: ALLOWED_TYPES,
        maximumSizeInBytes: MAX_BYTES,
        addRandomSuffix: true,
      }),
    });
    return Response.json(result);
  } catch (e) {
    return Response.json(
      { error: e instanceof Error ? e.message : "Upload failed" },
      { status: 500 },
    );
  }
}

/** Whether direct-to-Blob uploads are available (read by the admin UI). */
export async function GET() {
  return Response.json({ enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN) });
}
