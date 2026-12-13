"use client";

import { useEffect, useRef, useState } from "react";
import { Image as ImageIcon, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { fileUrl } from "@/lib/file-url";

type Row = Record<string, unknown>;

const DOCUMENT_TYPES = new Set(["programme-scan", "team-sheet", "newspaper", "document"]);

interface Props {
  row: Row;
  onClose: () => void;
  onDone: () => void;
}

interface Thumb {
  page: number;
  url: string;
}

function firstLink(row: Row): { href: string; name: string } | null {
  const files = Array.isArray(row.files) ? (row.files as Record<string, unknown>[]) : [];
  if (files.length > 0) {
    return {
      href: fileUrl(String(files[0].url ?? "")),
      name: String(files[0].originalFilename ?? "attachment"),
    };
  }
  const path = String(row.filePath ?? "");
  if (!path) return null;
  return { href: fileUrl(path), name: String(row.originalFilename ?? "attachment") };
}

/**
 * Second review dialog: "Add to programme".
 *
 * Photographs and stories carry their text story inline (the photo-grid
 * prints the story as the caption). Documents are reviewed page by page —
 * the selected pages are rendered to images here (pdf.js runs in the
 * browser) so only the important parts join the programme as pictures.
 */
export function AddToProgrammeDialog({ row, onClose, onDone }: Props) {
  const type = String(row.type ?? "");
  const isDoc = DOCUMENT_TYPES.has(type);
  const link = firstLink(row);

  const [story, setStory] = useState(String(row.description ?? ""));
  const [busy, setBusy] = useState(false);
  const [thumbs, setThumbs] = useState<Thumb[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadErr, setLoadErr] = useState("");
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [includeOriginal, setIncludeOriginal] = useState(true);
  const [manual, setManual] = useState<File[]>([]);
  const pdfRef = useRef<Awaited<ReturnType<typeof loadPdf>> | null>(null);
  const manualInput = useRef<HTMLInputElement>(null);

  // Load & thumbnail the document when the dialog opens.
  useEffect(() => {
    if (!isDoc || !link) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadErr("");
      try {
        const res = await fetch(link.href);
        if (!res.ok) throw new Error(`Could not open the file (${res.status})`);
        const buf = await res.arrayBuffer();
        const head = new Uint8Array(buf.slice(0, 5));
        const pdfMagic = head[0] === 0x25 && head[1] === 0x50 && head[2] === 0x44 && head[3] === 0x46; // %PDF
        if (pdfMagic) {
          const pdf = await loadPdf(buf);
          if (cancelled) return;
          pdfRef.current = pdf;
          const out: Thumb[] = [];
          for (let n = 1; n <= pdf.numPages; n++) {
            const page = await pdf.getPage(n);
            const base = page.getViewport({ scale: 1 });
            const viewport = page.getViewport({ scale: Math.min(200 / base.width, 1.4) });
            const canvas = document.createElement("canvas");
            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);
            const ctx = canvas.getContext("2d");
            if (!ctx) throw new Error("Canvas unavailable");
            await page.render({ canvas, canvasContext: ctx, viewport }).promise;
            out.push({ page: n, url: canvas.toDataURL("image/jpeg", 0.7) });
          }
          if (cancelled) return;
          setThumbs(out);
          setSel(new Set(out.map((t) => t.page)));
        } else {
          // Not a PDF — a scanned image can go in as-is.
          setThumbs([]);
        }
      } catch (e) {
        if (!cancelled) setLoadErr(e instanceof Error ? e.message : "Could not read the file");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDoc, link?.href]);

  function toggle(page: number) {
    setSel((prev) => {
      const next = new Set(prev);
      if (next.has(page)) next.delete(page);
      else next.add(page);
      return next;
    });
  }

  async function confirm() {
    if (busy) return;
    const needsPicture = isDoc;
    const pageBlobs = pdfRef.current && sel.size > 0 ? await renderSelected() : [];
    const parts: File[] = [...pageBlobs, ...manual];
    const useOriginalImage =
      isDoc && !pdfRef.current && thumbs.length === 0 && includeOriginal && link !== null;

    if (needsPicture && parts.length === 0 && !useOriginalImage) {
      toast.error("Select at least one page or add an image — documents join the programme as pictures");
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      fd.set("story", story);
      if (useOriginalImage && link) {
        const res = await fetch(link.href);
        if (!res.ok) throw new Error("Could not fetch the attachment");
        const blob = await res.blob();
        fd.append("file", new File([blob], link.name, { type: blob.type || "image/jpeg" }));
      }
      for (const f of parts) fd.append("file", f);
      const res = await fetch(`/api/submissions/${String(row.id)}/add-to-programme`, {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(String(data.error ?? "Request failed"));
      toast.success(
        data.createdPhotos > 0
          ? `Added to the programme — ${data.createdPhotos} picture${data.createdPhotos > 1 ? "s" : ""} created`
          : "Added to the programme",
      );
      onDone();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not add to programme");
    } finally {
      setBusy(false);
    }
  }

  async function renderSelected(): Promise<File[]> {
    const pdf = pdfRef.current;
    if (!pdf) return [];
    const out: File[] = [];
    for (const n of Array.from(sel).sort((a, b) => a - b)) {
      const page = await pdf.getPage(n);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: Math.min(2, 1600 / base.width) });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.85),
      );
      if (blob) out.push(new File([blob], `page-${n}.jpg`, { type: "image/jpeg" }));
    }
    return out;
  }

  const title =
    type === "photograph"
      ? "Add picture to programme"
      : isDoc
        ? "Add document to programme"
        : type === "sponsor-info"
          ? "Add sponsor to programme"
          : "Add story to programme";

  const storyLabel =
    type === "photograph" || isDoc
      ? "Text story — when is this from? (printed with the picture)"
      : "The story (edit if needed)";

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Second review — this contribution is already in the archive; here you add it to the
            Programme Builder (it appears under Programme Assets and in the builder&apos;s pickers).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* ── Photograph preview ── */}
          {type === "photograph" && link ? (
            <div className="overflow-hidden rounded-lg border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={link.href} alt="" className="max-h-64 w-full object-contain bg-muted" />
            </div>
          ) : null}

          {/* ── Document page picker ── */}
          {isDoc ? (
            <div className="space-y-2">
              <Label>Review the document — pick the important parts as pictures</Label>
              {loading ? (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" /> Rendering pages…
                </p>
              ) : loadErr ? (
                <p className="text-sm text-destructive">{loadErr}</p>
              ) : thumbs.length > 0 ? (
                <>
                  <p className="text-xs text-muted-foreground">
                    {thumbs.length} page{thumbs.length > 1 ? "s" : ""} · {sel.size} selected ·
                    click to include or exclude
                  </p>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {thumbs.map((t) => {
                      const on = sel.has(t.page);
                      return (
                        <button
                          key={t.page}
                          type="button"
                          onClick={() => toggle(t.page)}
                          className={`relative cursor-pointer overflow-hidden rounded-md border-2 transition-all ${
                            on ? "border-primary shadow-md" : "border-border opacity-60 hover:opacity-100"
                          }`}
                          title={`Page ${t.page}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={t.url} alt={`Page ${t.page}`} className="block w-full" />
                          <span className="absolute right-1 bottom-1 rounded bg-black/60 px-1 text-[10px] text-white">
                            {t.page}
                          </span>
                          {on ? (
                            <span className="absolute top-1 left-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                              ✓
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : thumbs.length === 0 && !loading && !loadErr && link ? (
                <div className="flex items-center gap-3 rounded-lg border border-border p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={link.href} alt="" className="max-h-32 rounded border" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{link.name}</p>
                    <label className="mt-1 flex cursor-pointer items-center gap-2 text-sm">
                      <Checkbox
                        checked={includeOriginal}
                        onCheckedChange={(v) => setIncludeOriginal(v === true)}
                      />
                      Include this image in the programme
                    </label>
                  </div>
                </div>
              ) : null}
              <div className="flex items-center gap-2">
                <input
                  ref={manualInput}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    const list = Array.from(e.target.files ?? []);
                    if (list.length) setManual((m) => [...m, ...list]);
                    e.target.value = "";
                  }}
                />
                <Button type="button" variant="outline" size="sm" onClick={() => manualInput.current?.click()}>
                  <ImageIcon className="size-4" /> Add your own image (crop & upload)
                </Button>
                {manual.length > 0 ? (
                  <span className="text-xs text-muted-foreground">{manual.length} custom image(s) ready</span>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* ── Sponsor note ── */}
          {type === "sponsor-info" ? (
            <p className="rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground">
              This sponsor joins the programme&apos;s sponsor pages and the Programme Assets shelf.
            </p>
          ) : null}

          {/* ── Story ── */}
          {type !== "sponsor-info" ? (
            <div className="space-y-1.5">
              <Label htmlFor="prog-story">{storyLabel}</Label>
              <Textarea
                id="prog-story"
                value={story}
                onChange={(e) => setStory(e.target.value)}
                rows={4}
                placeholder="When did this happen? What do you remember?"
              />
            </div>
          ) : null}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="button" variant="gold" onClick={confirm} disabled={busy}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
            Add to programme
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Dynamic import keeps pdf.js out of the initial admin bundle. */
async function loadPdf(data: ArrayBuffer) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();
  const doc = await pdfjs.getDocument({ data }).promise;
  return doc;
}
