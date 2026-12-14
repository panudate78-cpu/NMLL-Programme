"use client";

import { useState } from "react";
import { toast } from "sonner";
import { uploadFilesToBlob } from "@/lib/client-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const TYPES = [
  { value: "photograph", label: "Photograph" },
  { value: "programme-scan", label: "Programme scan" },
  { value: "team-sheet", label: "Team sheet" },
  { value: "story", label: "Story" },
  { value: "memory", label: "Memory" },
  { value: "newspaper", label: "Newspaper article" },
  { value: "document", label: "Historical document" },
  { value: "sponsor-info", label: "Sponsor details (past and present)" },
  { value: "video", label: "Video (external link only)" },
];

/** Reject with `message` if `promise` has not settled within `ms`. */
function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promise.finally(() => {
      if (timer) clearTimeout(timer);
    }),
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(message)), ms);
    }),
  ]);
}

// The direct-to-storage leg can stall silently (the Blob client retries
// transient errors up to 10 times with backoff — minutes of dead air), and a
// wedged serverless call never resolves on its own. Cap both so the button
// always moves: storage gets 30 s before we give up, the final POST45 s.
const BLOB_UPLOAD_TIMEOUT_MS = 30_000;
const SUBMIT_TIMEOUT_MS = 45_000;
// Serverless request bodies are capped at 4.5 MB — keep direct sending
// comfortably under it (multipart overhead included). Small contributions
// (the common case) skip the storage round trip entirely and travel inside
// the single POST: one request instead of token + upload + submit, which is
// what makes a 248 KB file feel instant. Batches over this limit go
// straight to Blob storage client-side, where size is uncapped.
const DIRECT_MAX_BYTES = 4 * 1024 * 1024;

export function ContributeForm({ blobEnabled = false }: { blobEnabled?: boolean }) {
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [type, setType] = useState("photograph");
  const [chosen, setChosen] = useState<File[]>([]);
  const [uploadNote, setUploadNote] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const form = e.currentTarget;
      const fd = new FormData(form);
      fd.set("type", type);
      const totalBytes = chosen.reduce((n, f) => n + f.size, 0);
      if (chosen.length > 0 && totalBytes <= DIRECT_MAX_BYTES) {
        // Small contributions ride inside this one POST — the server stores
        // them durably (Blob when linked). One round trip instead of
        // token + upload + submit, so small files send almost instantly.
        setUploadNote(chosen.length > 1 ? "Sending your files…" : "Sending your file…");
      } else if (blobEnabled && chosen.length > 0) {
        // Over the request cap: bytes go straight to durable cloud storage;
        // this request only carries the resulting URLs (tiny body, safe for
        // any batch size). The note appears immediately so the button never
        // sits dead on "Sending…" while the first bytes are in the air.
        setUploadNote(chosen.length > 1 ? "Uploading your files…" : "Uploading your file…");
        try {
          const stored = await withTimeout(
            uploadFilesToBlob(chosen, "contributions", (d, total) =>
              setUploadNote(`Uploading ${d} of ${total} files…`),
            ),
            BLOB_UPLOAD_TIMEOUT_MS,
            "Direct upload timed out",
          );
          fd.delete("file");
          fd.set("files", JSON.stringify(stored));
        } catch (blobErr) {
          console.warn("Direct-to-storage upload failed", blobErr);
          throw new Error(
            "Uploading your files is taking too long, and they are too large to send any other way — please try again in a moment, or send fewer or smaller files.",
          );
        }
      }
      const res = await withTimeout(
        fetch("/api/submissions", { method: "POST", body: fd }),
        SUBMIT_TIMEOUT_MS,
        "The server took too long to respond — please check your connection and try again.",
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Something went wrong — please try again.");
      setDone(true);
      form.reset();
      setChosen([]);
      toast.success("Thank you — your contribution has been received for review.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setSubmitting(false);
      setUploadNote("");
    }
  }

  if (done) {
    return (
      <div className="py-8 text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-50 text-2xl text-emerald-600">
          ✓
        </div>
        <h2 className="mt-4 font-display text-xl font-semibold">Thank you!</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-navy-950/65">
          Your contribution has been received and is waiting for review by the archive team. If we
          need anything else, we will email you.
        </p>
        <Button className="mt-6" variant="outline" onClick={() => setDone(false)}>
          Send another contribution
        </Button>
      </div>
    );
  }

  const isVideo = type === "video";

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="type">What are you sending?</Label>
          <select
            id="type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="year">Year (if you know it)</Label>
          <Input id="year" name="year" type="number" placeholder="e.g. 1985" min={1970} max={2030} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contributorName">Your name</Label>
          <Input id="contributorName" name="contributorName" placeholder="How should we credit you?" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email address *</Label>
          <Input id="email" name="email" type="email" required placeholder="you@example.co.uk" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" placeholder="e.g. Finals day at the Rec, 1994" />
      </div>

      {isVideo ? (
        <div className="space-y-2">
          <Label htmlFor="videoUrl">External video URL *</Label>
          <Input
            id="videoUrl"
            name="videoUrl"
            type="url"
            required
            placeholder="https://www.youtube.com/watch?v=… (or Google Drive / OneDrive link)"
          />
          <p className="text-xs text-navy-950/50">
            We keep links only — video files themselves are never uploaded or stored.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <Label htmlFor="file">
            {blobEnabled
              ? "Files (optional for stories and memories)"
              : "File (optional for stories and memories)"}
          </Label>
          <Input
            id="file"
            name="file"
            type="file"
            multiple={blobEnabled}
            accept="image/*,.pdf,.doc,.docx,.txt,.csv"
            onChange={(e) => setChosen(Array.from(e.target.files ?? []))}
          />
          <p className="text-xs text-navy-950/50">
            {blobEnabled
              ? "Select as many photographs, scans or documents as you like — up to 50 MB each."
              : "Photographs, scans and documents up to 50 MB."}{" "}
            Stories and memories can be sent without files.
            {chosen.length > 1 ? ` ${chosen.length} files selected.` : ""}
          </p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          rows={5}
          placeholder={
            isVideo
              ? "What does this video show? Where and when was it filmed?"
              : "What is happening? Who is in it? Anything you remember…"
          }
        />
      </div>

      <div className="rounded-lg border border-navy-950/10 bg-[#faf8f4] p-4">
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            name="permissionGranted"
            value="true"
            required
            className="mt-0.5 size-4 shrink-0 accent-[#1a3a2a]"
          />
          <span>
            I give permission for the information and pictures I am submitting to be used in
            New Malden Little League publications, online or in print — including the 50th
            Anniversary Programme, the archive website and NMLL social media.
          </span>
        </label>
      </div>

      <p className="text-xs leading-relaxed text-navy-950/50">
        Submissions are private until reviewed. Names may appear in approved website and programme
        material; we avoid using children&apos;s names in social-media posts. Current player details
        and personal contact information are not published.
      </p>

      <Button type="submit" disabled={submitting} className="w-full md:w-auto">
        {submitting ? uploadNote || "Sending…" : "Send contribution"}
      </Button>
    </form>
  );
}
