import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { UPLOAD_DIR } from "@/db";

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
  if (!rel || /^(https?:|data:)/.test(rel)) return;
  const abs = path.join(UPLOAD_DIR, rel);
  if (abs.startsWith(UPLOAD_DIR) && fs.existsSync(abs)) {
    fs.unlinkSync(abs);
  }
}
