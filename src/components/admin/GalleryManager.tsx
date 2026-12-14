"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { fileUrl } from "@/lib/file-url";
import { uploadFilesToBlob } from "@/lib/client-upload";

type Item = { id: number; filepath: string };

/**
 * The whole gallery admin: pick images → they appear. No forms, no fields.
 * Uploads go direct to blob when configured (multi-file, no size cap);
 * otherwise each file posts as multipart to /api/gallery.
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
      // Ask the server whether direct-to-storage uploads are available.
      let blobReady = false;
      try {
        const r = await fetch("/api/upload");
        blobReady = Boolean((await r.json())?.enabled);
      } catch {
        blobReady = false;
      }

      if (blobReady) {
        const uploaded = await uploadFilesToBlob(files, "gallery", (done, total) =>
          setNote(`Uploading ${done} of ${total}…`),
        );
        for (const u of uploaded) {
          const res = await fetch("/api/gallery", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: u.url }),
          });
          if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.error ?? "Save failed");
        }
      } else {
        for (const [i, file] of files.entries()) {
          setNote(`Uploading ${i + 1} of ${files.length}…`);
          const fd = new FormData();
          fd.append("files", file);
          const res = await fetch("/api/gallery", { method: "POST", body: fd });
          if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.error ?? "Upload failed");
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

  async function remove(id: number) {
    if (!window.confirm("Remove this picture from the gallery?")) return;
    try {
      const res = await fetch(`/api/gallery/${id}`, { method: "DELETE" });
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
