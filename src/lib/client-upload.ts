// Client-side direct-to-storage uploads (Vercel Blob).
//
// Why: serverless request bodies are capped at 4.5 MB, so batches of photos
// can never travel through a Next.js API route. Instead the browser sends the
// bytes straight to Blob storage via a short-lived token minted by
// POST /api/upload (handleUpload), and only the resulting URLs are posted to
// our APIs — tiny JSON/multipart bodies that fit comfortably under any cap.
//
// Used by the public Contribute form and the admin archive dialog.
import { upload } from "@vercel/blob/client";

export type UploadedFile = {
  url: string;
  originalFilename: string;
  mimeType: string;
  size: number;
};

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  heic: "image/heic",
  heif: "image/heif",
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  txt: "text/plain",
  csv: "text/csv",
};

/** Best-effort MIME type — extensions first (iOS often reports octet-stream). */
function mimeFor(file: File): string | null {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const fromExt = MIME_BY_EXT[ext];
  if (fromExt) return fromExt;
  if (file.type && file.type !== "application/octet-stream") return file.type;
  return null;
}

function uploadPath(folder: string, name: string): string {
  const slug =
    name
      .replace(/[^a-zA-Z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(-80) || "file";
  return `${folder}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}-${slug}`;
}

/**
 * Upload files straight from the browser to Vercel Blob (public URLs).
 * Returns one entry per file, in the same order as `files`.
 */
export async function uploadFilesToBlob(
  files: File[],
  folder: string,
  onProgress?: (done: number, total: number) => void,
): Promise<UploadedFile[]> {
  for (const f of files) {
    if (f.size > MAX_UPLOAD_BYTES) {
      throw new Error(`"${f.name}" is larger than 50 MB — please send a smaller file.`);
    }
    if (!mimeFor(f)) {
      throw new Error(
        `Sorry — "${f.name}" is not a supported file type (use JPG, PNG, WEBP, HEIC, PDF, DOCX, XLSX, TXT or CSV).`,
      );
    }
  }

  let done = 0;
  return Promise.all(
    files.map(async (f) => {
      const mime = mimeFor(f)!;
      const blob = await upload(uploadPath(folder, f.name), f, {
        access: "public",
        handleUploadUrl: "/api/upload",
        contentType: mime,
      });
      done += 1;
      onProgress?.(done, files.length);
      return { url: blob.url, originalFilename: f.name, mimeType: mime, size: f.size };
    }),
  );
}
