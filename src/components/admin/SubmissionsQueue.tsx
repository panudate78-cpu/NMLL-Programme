"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { fileUrl } from "@/lib/file-url";
import { AddToProgrammeDialog } from "./AddToProgrammeDialog";
import { formatDate } from "@/lib/utils";

type Row = Record<string, unknown>;

const TYPE_LABELS: Record<string, string> = {
  photograph: "Photograph",
  "programme-scan": "Programme scan",
  "team-sheet": "Team sheet",
  story: "Story",
  memory: "Memory",
  newspaper: "Newspaper article",
  document: "Historical document",
  "sponsor-info": "Sponsor details (past and present)",
  "sponsor-enquiry": "Sponsorship enquiry",
  video: "Video link",
  contact: "Contact message",
};

const STATUS_BADGE: Record<string, { label: string; variant: "success" | "secondary" | "danger" | "gold" }> = {
  pending: { label: "Pending", variant: "gold" },
  approved: { label: "Approved", variant: "success" },
  rejected: { label: "Rejected", variant: "danger" },
};

/** Types with a second review: the "Add to programme" button. */
const PROGRAMME_TYPES = new Set([
  "photograph",
  "programme-scan",
  "team-sheet",
  "newspaper",
  "document",
  "story",
  "memory",
  "sponsor-info",
]);

function fileLinks(row: Row): { href: string; name: string }[] {
  const files = Array.isArray(row.files) ? (row.files as Record<string, unknown>[]) : [];
  if (files.length > 0) {
    return files.map((f, i) => ({
      // Blob objects are absolute; locally-stored fallback files are relative
      // paths that must go through /api/files/ (a raw relative href would
      // resolve against /admin/submissions/ and 404).
      href: fileUrl(String(f.url ?? "")),
      name: String(f.originalFilename ?? `file ${i + 1}`),
    }));
  }
  const path = String(row.filePath ?? "");
  if (!path) return [];
  return [
    {
      href: fileUrl(path),
      name: String(row.originalFilename ?? "download"),
    },
  ];
}

export function SubmissionsQueue({
  rows,
  counts,
}: {
  rows: Row[];
  counts: { pending: number; approved: number; rejected: number };
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [progRow, setProgRow] = useState<Row | null>(null);

  async function act(id: number, action: "approve" | "reject" | "reset" | "delete") {
    setBusy(id);
    try {
      let res: Response;
      if (action === "approve") {
        res = await fetch(`/api/submissions/${id}/approve`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reviewNotes: notes[id] ?? "" }),
        });
      } else if (action === "reset") {
        res = await fetch(`/api/submissions/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "pending" }),
        });
      } else if (action === "reject") {
        res = await fetch(`/api/submissions/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "rejected", reviewNotes: notes[id] ?? "" }),
        });
      } else {
        const row = rows.find((r) => Number(r.id) === id);
        const created = row && (String(row.resultEntity ?? "") || row.timelineEventId);
        const msg = created
          ? `Delete this submission AND everything approval created from it (the ${String(row!.resultEntity || "archive")} record, its draft timeline entry and any programme images)?\n\nOK = delete both · Cancel = keep both.`
          : "Delete this submission permanently?";
        if (!confirm(msg)) return;
        res = await fetch(`/api/submissions/${id}`, { method: "DELETE" });
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      toast.success(
        action === "approve"
          ? data.resultEntity
            ? data.resultCount > 1
              ? `Approved — ${data.resultCount} records added to the archive`
              : `Approved — added to the archive as ${data.resultEntity} #${data.resultId}`
            : "Approved"
          : action === "reject"
            ? "Rejected"
            : action === "reset"
              ? "Moved back to pending"
              : "Deleted",
      );
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">Submissions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every contribution from the public website enters this queue first. Nothing becomes an
            archive record — or anything public — until you approve it. Approved contributions then
            get a second review: <span className="font-medium">Add to programme</span>.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            <span className="font-medium">Publication guidance:</span> names may be included in
            approved website or programme material. Do not use children&apos;s names in social-media
            posts, and never publish current player details or personal contact information.
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          <Badge variant="gold">Pending {counts.pending}</Badge>
          <Badge variant="success">Approved {counts.approved}</Badge>
          <Badge variant="secondary">Rejected {counts.rejected}</Badge>
        </div>
      </div>

      <div className="flex gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/submissions">All</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/submissions?status=pending">Pending</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/submissions?status=approved">Approved</Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/submissions?status=rejected">Rejected</Link>
        </Button>
      </div>

      {rows.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No submissions here yet. Contributions from the public Contribute page will appear in
            this queue.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {rows.map((row) => {
            const id = Number(row.id);
            const status = String(row.status ?? "pending");
            const badge = STATUS_BADGE[status] ?? STATUS_BADGE.pending;
            const links = fileLinks(row);
            return (
              <Card key={id}>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{TYPE_LABELS[String(row.type)] ?? String(row.type)}</Badge>
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                      {row.year ? <Badge variant="secondary">{String(row.year)}</Badge> : null}
                      {String(row.type) !== "contact" ? (
                        <Badge variant={row.permissionGranted ? "success" : "danger"}>
                          {row.permissionGranted ? "Permission granted" : "No publication permission"}
                        </Badge>
                      ) : null}
                      {row.programmeAddedAt ? (
                        <Badge variant="gold">In programme</Badge>
                      ) : null}
                    </div>
                    <span className="text-xs text-muted-foreground">{formatDate(Number(row.createdAt))}</span>
                  </div>
                  <CardTitle className="text-base">
                    {String(row.title || "Untitled contribution")}
                  </CardTitle>
                  <CardDescription>
                    From {String(row.contributorName || "Anonymous")} · {String(row.email)}
                    {row.phone ? <> · {String(row.phone)}</> : null}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {row.description ? (
                    <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                      {String(row.description)}
                    </p>
                  ) : null}
                  {row.videoUrl ? (
                    <a
                      href={String(row.videoUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="block break-all text-sm text-primary underline-offset-2 hover:underline"
                    >
                      {String(row.videoUrl)}
                    </a>
                  ) : null}
                  {links.length === 1 ? (
                    <a href={links[0].href} target="_blank" rel="noreferrer" className="text-sm text-primary underline-offset-2 hover:underline">
                      View attached file ({links[0].name})
                    </a>
                  ) : links.length > 1 ? (
                    <div className="space-y-0.5">
                      <p className="text-xs font-medium text-muted-foreground">
                        {links.length} attached files:
                      </p>
                      <ul className="space-y-0.5">
                        {links.map((l, i) => (
                          <li key={`${l.href}-${i}`}>
                            <a
                              href={l.href}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sm text-primary underline-offset-2 hover:underline"
                            >
                              {i + 1}. {l.name}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {status === "approved" && row.resultEntity ? (
                    <p className="text-xs text-muted-foreground">
                      Archive record: {String(row.resultEntity)} #{String(row.resultId)}
                    </p>
                  ) : null}
                  {row.reviewNotes ? (
                    <p className="text-xs text-muted-foreground">Notes: {String(row.reviewNotes)}</p>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-2">
                    <Input
                      placeholder="Review notes…"
                      value={notes[id] ?? ""}
                      onChange={(e) => setNotes((n) => ({ ...n, [id]: e.target.value }))}
                      className="h-8 max-w-xs"
                    />
                    {status !== "approved" ? (
                      <Button size="sm" disabled={busy === id} onClick={() => act(id, "approve")}>
                        Approve
                      </Button>
                    ) : null}
                    {status === "approved" && PROGRAMME_TYPES.has(String(row.type)) ? (
                      <Button
                        size="sm"
                        variant="gold"
                        onClick={() => setProgRow(row)}
                        title={
                          row.programmeAddedAt
                            ? "Already in the programme — add more pictures if needed"
                            : "Second review: add this contribution to the Programme Builder"
                        }
                      >
                        {row.programmeAddedAt ? "Add more to programme" : "Add to programme"}
                      </Button>
                    ) : null}
                    {status !== "rejected" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy === id}
                        onClick={() => act(id, "reject")}
                      >
                        Reject
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline" disabled={busy === id} onClick={() => act(id, "reset")}>
                        Reset to pending
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" disabled={busy === id} onClick={() => act(id, "delete")}>
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {progRow ? (
        <AddToProgrammeDialog
          row={progRow}
          onClose={() => setProgRow(null)}
          onDone={() => {
            setProgRow(null);
            router.refresh();
          }}
        />
      ) : null}
    </div>
  );
}
