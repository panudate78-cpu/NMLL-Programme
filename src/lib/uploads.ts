import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { del } from "@vercel/blob";
import { UPLOAD_DIR } from "@/db";
import type { SubmissionFile } from "@/db/schema";

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
const DOC_EXT = new Set([".pdf", ".doc", ".docx", ".xls", ".xlsx", ".csv", ".txt", ".rtf"]);

export interface SavedFile {
  filename: string; // stored name, relative to /uploads
  originalFilename: string;
  mimeType: string;
  size: number;
  kind: "image" | "document" | "video" | "other";
}

function kindFor(ext: string, mime: string): SavedFile["kind"] {
  if (IMAGE_EXT.has(ext)) return "image";
  if (ext === ".mp4" || ext === ".mov" || ext === ".webm" || mime.startsWith("video/")) return "video";
  if (DOC_EXT.has(ext)) return "document";
  return "other";
}

/** True when a Vercel Blob store is linked (BLOB_READ_WRITE_TOKEN is set). */
export function blobEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

/** True for URLs hosted in a Vercel Blob store. */
export function isBlobUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname.endsWith(".blob.vercel-storage.com");
  } catch {
    return false;
  }
}

/**
 * Parse and validate the `files` JSON field produced by client-side direct
 * uploads. Only Vercel Blob URLs are accepted — the bytes never pass through
 * the server, and video files are rejected (links only, per club policy).
 */
export function parseStoredFiles(raw: string): SubmissionFile[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Invalid files payload");
  }
  if (!Array.isArray(parsed) || parsed.length < 1 || parsed.length > 200) {
    throw new Error("Invalid files payload");
  }
  return parsed.map((f) => {
    const rec = (f ?? {}) as Record<string, unknown>;
    const url = String(rec.url ?? "");
    if (!isBlobUrl(url)) throw new Error("Invalid file URL");
    const mimeType = String(rec.mimeType ?? "application/octet-stream");
    if (mimeType.startsWith("video/")) {
      throw new Error("Video contributions must be a link — video files are not accepted");
    }
    return {
      url,
      originalFilename: String(rec.originalFilename ?? "file").slice(0, 200),
      mimeType,
      size: Number(rec.size) || 0,
    };
  });
}

/** Persist an uploaded file into /uploads and return its metadata. */
export async function saveUpload(file: File, folder = ""): Promise<SavedFile> {
  const original = file.name || "file";
  const ext = path.extname(original).toLowerCase() || guessExt(file.type);
  const stem = path.basename(original, path.extname(original)).replace(/[^a-zA-Z0-9-_]+/g, "-").slice(0, 60) || "file";
  const stored = `${crypto.randomBytes(8).toString("hex")}-${stem}${ext}`;
  const rel = folder ? path.posix.join(folder, stored) : stored;
  const abs = path.join(UPLOAD_DIR, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const buf = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(abs, buf);
  return {
    filename: rel,
    originalFilename: original,
    mimeType: file.type || "application/octet-stream",
    size: buf.length,
    kind: kindFor(ext, file.type || ""),
  };
}

function guessExt(mime: string): string {
  const map: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "application/pdf": ".pdf",
    "video/mp4": ".mp4",
  };
  return map[mime] ?? "";
}

export function uploadUrl(rel: string | null | undefined): string {
  if (!rel) return "";
  if (/^(https?:|data:|blob:)/.test(rel)) return rel;
  return `/api/files/${rel.split("/").map(encodeURIComponent).join("/")}`;
}

export function deleteUpload(rel: string | null | undefined) {
  if (!rel || /^data:/.test(rel)) return;
  if (/^https?:/.test(rel)) {
    // Blob-hosted files: remove the object from the store (best effort —
    // the caller is synchronous, so the delete races the response).
    if (isBlobUrl(rel)) void del(rel).catch(() => {});
    return;
  }
  const abs = path.join(UPLOAD_DIR, rel);
  if (abs.startsWith(UPLOAD_DIR) && fs.existsSync(abs)) {
    fs.unlinkSync(abs);
  }
}
