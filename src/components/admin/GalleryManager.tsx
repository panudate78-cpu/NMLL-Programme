"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { fileUrl } from "@/lib/file-url";
import { uploadFilesToBlob } from "@/lib/client-upload";

type Item = { id: number; filepath: string };
type Failure = { file: File; message: string };

/** Per-batch upload strategy memory: learns from early failures so the
 *  rest of a big batch doesn't repeat a dead route312 times. */
type BatchCtx = {
  serverStorageFails: number;
  preferDirect: boolean;
  directChecked: boolean;
  directEnabled: boolean;
  consecutiveStorageFails: number;
  serverReason: string;
  firstFailureToasted: boolean;
  stopped: boolean;
};

/** Serverless request bodies cap at ~4.5 MB — stay safely under it. */
const MULTIPART_MAX_BYTES = 4 * 1024 * 1024;

/** Pictures upload in parallel — a312-photo batch must not crawl one
 *  request at a time. Each file succeeds or fails on its own; a single
 *  bad file never kills the rest of the batch. */
const CONCURRENCY = 4;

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
 *    function body), but every step has a hard timeout and a clear error;
 *  - a storage failure on the server falls back to the direct route for
 *    that file, visibly ("retrying directly…") instead of silently;
 *  - files run CONCURRENCY at a time and failures are collected, not
 *    fatal: the batch finishes, the summary says what failed, and a
 *    "Retry failed" button re-runs only those.
 */
export function GalleryManager({ images }: { images: Item[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [failed, setFailed] = useState<Failure[]>([]);

  /** Probe (once per batch) whether the direct browser→cloud route is
   *  configured at all. */
  async function ensureDirect(ctx: BatchCtx): Promise<boolean> {
    if (ctx.directChecked) return ctx.directEnabled;
    try {
      const r = await race(fetch("/api/upload"), 10_000, "Storage check timed out");
      ctx.directEnabled = Boolean(
        ((await r.json().catch(() => ({}))) as { enabled?: boolean })?.enabled,
      );
    } catch {
      ctx.directEnabled = false;
    }
    ctx.directChecked = true;
    return ctx.directEnabled;
  }

  /** Browser → cloud storage → save the row. Used for oversized files
   *  and as the fallback/learned route when the server path can't
   *  write to storage. */
  async function directSave(file: File, ctx: BatchCtx): Promise<void> {
    if (!(await ensureDirect(ctx))) {
      throw new Error(`“${file.name}” — direct cloud upload isn't available right now`);
    }
    const [u] = await race(
      uploadFilesToBlob([file], "gallery"),
      120_000,
      `“${file.name}” timed out — check your connection and try again`,
    );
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

  /** One picture end-to-end. Server route first (proven in production);
   *  on a server storage failure fall back to the direct route — and
   *  after two such failures, stop wasting time on the server for the
   *  rest of the batch. Throws on failure. */
  async function uploadOne(file: File, ctx: BatchCtx): Promise<void> {
    if (file.size > MULTIPART_MAX_BYTES || ctx.preferDirect) {
      await directSave(file, ctx);
      return;
    }

    const fd = new FormData();
    fd.append("files", file);
    const res = await race(
      fetch("/api/gallery", { method: "POST", body: fd }),
      60_000,
      `“${file.name}” took too long to upload — check your connection and try again`,
    );
    if (res.ok) return;

    const data = (await res.json().catch(() => ({}))) as { error?: string };
    const message = data.error ?? `Upload failed (${res.status})`;
    if (/storage/i.test(message)) {
      ctx.serverStorageFails += 1;
      ctx.serverReason = message;
      if (ctx.serverStorageFails >= 2) ctx.preferDirect = true;
      setNote("Storage hiccup — retrying directly…");
      try {
        await directSave(file, ctx);
      } catch (err) {
        const directMsg = err instanceof Error ? err.message : "Direct upload failed";
        throw new Error(`${directMsg} — server said: ${message}`);
      }
      return;
    }
    throw new Error(message);
  }

  /** Run files CONCURRENCY at a time. Failures are collected (never
   *  thrown) so one bad photo can't abandon the rest — but if cloud
   *  storage itself keeps failing, a circuit breaker stops the batch
   *  early with the exact reason instead of grinding for hours. */
  async function runBatch(files: File[]): Promise<{ failures: Failure[]; stopped: boolean }> {
    const total = files.length;
    let finished = 0;
    const failures: Failure[] = [];
    const queue = [...files];
    const ctx: BatchCtx = {
      serverStorageFails: 0,
      preferDirect: false,
      directChecked: false,
      directEnabled: false,
      consecutiveStorageFails: 0,
      serverReason: "",
      firstFailureToasted: false,
      stopped: false,
    };
    setNote(total > 1 ? `Uploading ${total} pictures…` : "Uploading…");

    const worker = async () => {
      for (;;) {
        if (ctx.stopped) return;
        const file = queue.shift();
        if (!file) return;
        try {
          await uploadOne(file, ctx);
          ctx.consecutiveStorageFails = 0;
        } catch (err) {
          const message = err instanceof Error ? err.message : "Upload failed";
          failures.push({ file, message });
          // Surface the FIRST failure immediately — the reason must not
          // hide inside a batch that could run for a long time.
          if (!ctx.firstFailureToasted) {
            ctx.firstFailureToasted = true;
            toast.error(`${file.name}: ${message}`);
          }
          if (/storage|direct cloud upload isn.t available/i.test(message)) {
            ctx.consecutiveStorageFails += 1;
            if (ctx.consecutiveStorageFails >= 3 && !ctx.stopped) {
              ctx.stopped = true;
              const remaining = queue.splice(0);
              for (const rf of remaining) {
                failures.push({ file: rf, message: "not attempted — batch stopped early" });
              }
              toast.error(
                `Cloud storage keeps failing — stopped the batch so it doesn't run for hours. ` +
                  `Reason: ${ctx.serverReason || message}. Fix storage, then tap “Retry failed”.`,
              );
            }
          }
        }
        finished += 1;
        if (!ctx.stopped) setNote(`Uploading ${finished} of ${total}…`);
      }
    };
    await Promise.all(
      Array.from({ length: Math.min(CONCURRENCY, queue.length) }, () => worker()),
    );
    return { failures, stopped: ctx.stopped };
  }

  function report(total: number, failures: Failure[], stopped: boolean) {
    const ok = total - failures.length;
    if (ok > 0) {
      toast.success(`${ok} picture${ok === 1 ? "" : "s"} added to the gallery`);
      router.refresh();
    }
    // When the breaker fired it already toasted the reason — don't stack
    // a second wall of text on top of it.
    if (failures.length && !stopped) {
      setFailed(failures);
      const more = failures.length > 1 ? ` — plus ${failures.length - 1} more` : "";
      toast.error(
        `${failures.length} of ${total} pictures failed: ${failures[0].message}${more}. ` +
          `Tap “Retry failed” to try just those again.`,
      );
    } else if (failures.length) {
      setFailed(failures);
    }
  }

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    setFailed([]);
    try {
      const { failures, stopped } = await runBatch(files);
      report(files.length, failures, stopped);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
      setNote("");
    }
  }

  async function retryFailed() {
    if (!failed.length) return;
    const files = failed.map((f) => f.file);
    setBusy(true);
    setFailed([]);
    try {
      const { failures, stopped } = await runBatch(files);
      report(files.length, failures, stopped);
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
        {failed.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={retryFailed}
            disabled={busy}
            className="text-destructive hover:bg-destructive/10"
          >
            <RefreshCw className="size-4" />
            Retry {failed.length} failed
          </Button>
        )}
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
