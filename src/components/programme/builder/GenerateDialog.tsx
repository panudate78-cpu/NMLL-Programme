"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface Props {
  programmeId: number;
  decades: string[];
}

type GenOption = { label: string; hint: string; req: Record<string, unknown> };

export function GenerateDialog({ programmeId, decades }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const decadeOptions: GenOption[] = decades.map((d) => ({
    label: `${d} section`,
    hint: "Decade opener + timeline + memories + gallery",
    req: { kind: "decade", decade: d },
  }));

  const options: { group: string; items: GenOption[] }[] = [
    {
      group: "Whole programme",
      items: [
        {
          label: "Generate everything",
          hint: "Cover, welcome, timeline, all decades, sponsors, memories, contributors, back cover",
          req: { kind: "full" },
        },
        { label: "Front cover", hint: "Title, hero photograph and crest", req: { kind: "cover" } },
      ],
    },
    {
      group: "Sections from the archive",
      items: [
        { label: "Timeline", hint: "Chronology of programme-flagged events", req: { kind: "timeline" } },
        { label: "Sponsor section", hint: "Advert pages built from the sponsor database", req: { kind: "sponsors" } },
        { label: "Memories section", hint: "Story pages from collected memories", req: { kind: "memories" } },
        { label: "Contributors page", hint: "Everyone flagged for the programme", req: { kind: "contributors" } },
        { label: "Volunteers page", hint: "Volunteers and committee members", req: { kind: "volunteers" } },
        { label: "Photo gallery", hint: "12 photographs per page", req: { kind: "gallery" } },
      ],
    },
    {
      group: "Decades",
      items: decadeOptions.length
        ? decadeOptions
        : [{ label: "No decades yet", hint: "Add timeline events first", req: {} }],
    },
  ];

  async function run(req: Record<string, unknown>) {
    if (!req.kind) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/programmes/${programmeId}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Generation failed");
      const messages: string[] = data.messages ?? [];
      if (data.created > 0) {
        toast.success(`${data.created} page${data.created === 1 ? "" : "s"} generated`);
        messages.filter(Boolean).slice(0, 2).forEach((m) => toast.message(m));
      } else {
        toast.message(messages[0] ?? "Nothing new to generate.");
      }
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="gold" size="sm" onClick={() => setOpen(true)} disabled={busy}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />} Generate
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Generate pages from the archive</DialogTitle>
            <DialogDescription>
              The system pulls events, photographs, stories, people and sponsors and drafts the pages — nothing is
              copied, everything stays linked to the archive.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] space-y-5 overflow-y-auto pr-1">
            {options.map((group) => (
              <div key={group.group}>
                <p className="mb-2 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {group.group}
                </p>
                <div className="space-y-1.5">
                  {group.items.map((opt) => (
                    <button
                      key={opt.label}
                      disabled={busy || !opt.req.kind}
                      onClick={() => run(opt.req)}
                      className={cn(
                        "group flex w-full cursor-pointer items-center gap-3 rounded-lg border border-border px-3.5 py-2.5 text-left transition-all",
                        opt.req.kind
                          ? "hover:border-primary/50 hover:bg-primary/5"
                          : "cursor-not-allowed opacity-50",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">{opt.label}</span>
                        <span className="block truncate text-xs text-muted-foreground">{opt.hint}</span>
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
