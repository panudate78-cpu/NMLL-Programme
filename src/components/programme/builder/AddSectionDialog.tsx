"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SECTION_LABELS, type SectionKind } from "@/lib/programme/sections";
import { cn } from "@/lib/utils";

interface Props {
  pageId: number;
}

const KIND_GROUPS: { label: string; kinds: SectionKind[] }[] = [
  { label: "Text & features", kinds: ["text", "quote", "divider", "toc", "stats"] },
  { label: "From the archive", kinds: ["photo", "photo-grid", "timeline", "story", "decade-intro"] },
  { label: "People & sponsors", kinds: ["people-list", "sponsor-grid", "sponsor-list", "advert-slot"] },
  { label: "Brand", kinds: ["crest"] },
];

const KIND_HINTS: Partial<Record<SectionKind, string>> = {
  text: "Heading and paragraphs",
  quote: "Pull quote with attribution",
  photo: "One photograph with caption",
  "photo-grid": "Gallery from the archive",
  timeline: "Chronology of events",
  "decade-intro": "Coloured decade opener",
  story: "Memories and stories",
  "people-list": "Players, volunteers, contributors",
  "sponsor-grid": "Sponsor advert cards",
  "sponsor-list": "Thank-you list of sponsors",
  "advert-slot": "Fixed-size paid advert placeholder",
  stats: "Big numbers strip",
  crest: "Club crest",
  divider: "Decorative rule",
  toc: "Table of contents",
};

export function AddSectionDialog({ pageId }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function add(kind: SectionKind) {
    setBusy(true);
    try {
      const res = await fetch(`/api/pages/${pageId}/sections`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success(`${SECTION_LABELS[kind]} added`);
      setOpen(false);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to add block");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-border py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:bg-primary/5 hover:text-primary"
      >
        <Plus className="size-3.5" /> Add content block
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Add content block</DialogTitle>
            <DialogDescription>Smart blocks pull their content from the archive.</DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] space-y-4 overflow-y-auto">
            {KIND_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="mb-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {group.label}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {group.kinds.map((kind) => (
                    <button
                      key={kind}
                      disabled={busy}
                      onClick={() => add(kind)}
                      className={cn(
                        "cursor-pointer rounded-lg border border-border px-3 py-2 text-left transition-all",
                        "hover:border-primary/50 hover:bg-primary/5",
                      )}
                    >
                      <span className="block text-xs font-semibold">{SECTION_LABELS[kind]}</span>
                      <span className="block text-[11px] text-muted-foreground">{KIND_HINTS[kind]}</span>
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
