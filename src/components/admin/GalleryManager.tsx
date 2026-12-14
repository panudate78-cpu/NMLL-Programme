"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { fileUrl } from "@/lib/file-url";
import { uploadFilesToBlob } from "@/lib/client-upload";

type Item = { id: number; filepath: string };

/** Serverless request bodies cap at ~4.5 MB — stay safely under it. */
const MULTIPART_MAX_BYTES = 4 * 1024 * 1024;

/** Reject if a promise doesn't settle — a stalled request must never
 *  leave the button spinning forever (that's exactly what happened). */
function race<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(message)), ms);
    }),
  ]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

/**
 * The whole gallery admin: pick images → they appear. No forms, no fields.
 *
 * Upload strategy (the direct-to-blob client path stalled silently in
 * production, so):
 *  - files ≤ 4 MB go through POST /api/gallery as multipart — the same
 *    proven route the contribution intake uses in production;
 *  - larger files still go browser → blob directly (they can't fit a
 *    function body), but every step has a hard timeout and a clear error.
 */
export function GalleryManager({ images }: { images: Item[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    try {
      const small = files.filter((f) => f.size <= MULTIPART_MAX_BYTES);
      const big = files.filter((f) => f.size > MULTIPART_MAX_BYTES);
      let done = 0;
      const total = files.length;
      const bump = () => {
        done += 1;
        setNote(`Uploading ${done} of ${total}…`);
      };

      // --- normal-sized pictures: proven server route, one per request ---
      for (const file of small) {
        setNote(`Uploading ${done + 1} of ${total}…`);
        const fd = new FormData();
        fd.append("files", file);
        const res = await race(
          fetch("/api/gallery", { method: "POST", body: fd }),
          60_000,
          `“${file.name}” took too long to upload — check your connection and try again`,
        );
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          const message = data.error ?? `Upload failed (${res.status})`;
          if (/storage/i.test(message)) {
            // Server-side storage failed — try the direct browser→cloud
            // route for this file instead (a different path entirely).
            const [u] = await race(
              uploadFilesToBlob([file], "gallery"),
              120_000,
              `“${file.name}” timed out — check your connection and try again`,
            );
            const res2 = await race(
              fetch("/api/gallery", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url: u.url }),
              }),
              30_000,
              "Saving the uploaded picture timed out",
            );
            if (!res2.ok) {
              const data2 = (await res2.json().catch(() => ({}))) as { error?: string };
              throw new Error(data2.error ?? message);
            }
          } else {
            throw new Error(message);
          }
        }
        bump();
      }

      // --- oversized pictures: direct to cloud storage, with timeouts ---
      if (big.length) {
        let enabled = false;
        try {
          const r = await race(fetch("/api/upload"), 10_000, "Storage check timed out");
          enabled = Boolean(((await r.json()) as { enabled?: boolean })?.enabled);
        } catch {
          enabled = false;
        }
        if (!enabled) {
          throw new Error(
            `“${big[0].name}” is larger than 4 MB and direct cloud upload isn’t available right now`,
          );
        }
        const uploaded = await race(
          uploadFilesToBlob(big, "gallery", bump),
          120_000,
          "Large files timed out — check your connection, or try smaller versions",
        );
        for (const u of uploaded) {
          const res = await race(
            fetch("/api/gallery", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ url: u.url }),
            }),
            30_000,
            "Saving the uploaded picture timed out",
          );
          if (!res.ok) {
            const data = (await res.json().catch(() => ({}))) as { error?: string };
            throw new Error(data.error ?? "Save failed");
          }
        }
      }

      toast.success(
        `${files.length} picture${files.length === 1 ? "" : "s"} added to the gallery`,
      );
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
      setNote("");
    }
  }

  async function removeAll() {
    if (!images.length) return;
    if (
      !window.confirm(
        `Remove ALL ${images.length} gallery pictures? This cannot be undone.`,
      )
    )
      return;
    setBusy(true);
    try {
      const res = await race(fetch("/api/gallery", { method: "DELETE" }), 60_000, "Clear timed out");
      const data = (await res.json().catch(() => ({}))) as { error?: string; removed?: number };
      if (!res.ok) throw new Error(data.error ?? "Clear failed");
      toast.success(`${data.removed ?? images.length} pictures removed`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not clear the gallery");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    if (!window.confirm("Remove this picture from the gallery?")) return;
    try {
      const res = await race(fetch(`/api/gallery/${id}`, { method: "DELETE" }), 30_000, "Delete timed out");
      if (!res.ok) throw new Error("Delete failed");
      toast.success("Picture removed");
      router.refresh();
    } catch {
      toast.error("Could not remove the picture");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => inputRef.current?.click()} disabled={busy}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
          {busy ? note || "Uploading…" : "Add pictures"}
        </Button>
        <p className="text-sm text-muted-foreground">
          Pick as many images as you like — they appear on /gallery straight away. No forms, no
          details needed.
        </p>
        {images.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={removeAll}
            disabled={busy}
            className="text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="size-4" />
            Remove all pictures
          </Button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={onPick}
        />
      </div>

      {images.length === 0 ? (
        <p className="mt-8 rounded-lg border border-dashed px-6 py-10 text-center text-sm text-muted-foreground">
          No gallery pictures yet — use <strong>Add pictures</strong> to put the first ones on the
          site.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((img) => (
            <div
              key={img.id}
              className="group relative overflow-hidden rounded-lg border bg-white"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={fileUrl(img.filepath)}
                alt=""
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
              <button
                type="button"
                onClick={() => remove(img.id)}
                aria-label="Remove picture"
                className="absolute top-2 right-2 rounded-md bg-black/60 p-1.5 text-white opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
