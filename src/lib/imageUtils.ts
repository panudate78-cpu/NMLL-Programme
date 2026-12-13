// ─── Image helpers ───────────────────────────────────────────────────────────
// Uploaded images are downscaled + recompressed before being stored in
// browser storage so a programme with hundreds of photos stays within quota.

const MAX_DIM = 1600; // px on the longest edge
const JPEG_QUALITY = 0.82;

/** Read a File, downscale it and return a compact data URL. */
export async function fileToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const scale = Math.min(1, MAX_DIM / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale);
    const h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return await readAsDataUrl(file);
    ctx.drawImage(img, 0, 0, w, h);
    // PNGs with transparency keep PNG, everything else becomes JPEG
    const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    return canvas.toDataURL(type, JPEG_QUALITY);
  } finally {
    URL.revokeObjectURL(url);
    bitmap?.close?.();
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Convert a remote image URL to a data URL so it can be safely rendered
 * into a canvas during PDF export. Falls back to the original URL if the
 * host does not allow CORS.
 */
export async function toDataUrl(src: string): Promise<string> {
  if (!src || src.startsWith('data:')) return src;
  try {
    const res = await fetch(src, { mode: 'cors' });
    if (!res.ok) return src;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return src;
  }
}

/** Replace every remote image in a JSON-ish structure with a data URL. */
export async function ensureDataUrls<T>(value: T): Promise<T> {
  const seen = new Map<string, string>();
  const clone = JSON.parse(JSON.stringify(value)) as unknown;

  const walk = async (node: unknown): Promise<void> => {
    if (Array.isArray(node)) {
      for (const item of node) await walk(item);
      return;
    }
    if (node && typeof node === 'object') {
      for (const [key, val] of Object.entries(node as Record<string, unknown>)) {
        if (typeof val === 'string' && /^https?:\/\//.test(val)) {
          if (!seen.has(val)) seen.set(val, await toDataUrl(val));
          (node as Record<string, unknown>)[key] = seen.get(val);
        } else {
          await walk(val);
        }
      }
    }
  };

  await walk(clone);
  return clone as T;
}

/** Rough storage size of a string in bytes (for the storage meter). */
export function stringBytes(s: string): number {
  return new Blob([s]).size;
}
