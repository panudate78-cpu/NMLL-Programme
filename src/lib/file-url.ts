/**
 * Public URL for a stored file.
 *
 * Absolute URLs (Vercel Blob objects, data URIs, blob: URIs) pass through
 * unchanged; relative storage paths are served by GET /api/files/<path>.
 *
 * Client-safe by design — no Node imports — so admin components can use it
 * alongside the server-side helpers in @/lib/uploads.
 */
export function fileUrl(rel: string | null | undefined): string {
  if (!rel) return "";
  if (/^(https?:|data:|blob:)/.test(rel)) return rel;
  return `/api/files/${rel.split("/").map(encodeURIComponent).join("/")}`;
}
