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
import { PAGE_TYPES, type PageType } from "@/lib/programme/sections";
import { cn } from "@/lib/utils";

interface Props {
  programmeId: number;
}

export function AddPageDialog({ programmeId }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function add(pageType: PageType) {
    setBusy(true);
    try {
      const res = await fetch(`/api/programmes/${programmeId}/pages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pageType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      toast.success("Page added");
      setOpen(false);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to add page");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="outline" size="sm" className="w-full" onClick={() => setOpen(true)}>
        <Plus className="size-4" /> Add page
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add a page</DialogTitle>
            <DialogDescription>
              Pages start with sensible content blocks — you can generate whole sections automatically too.
            </DialogDescription>
          </DialogHeader>
          <div className="grid max-h-[60vh] grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
            {PAGE_TYPES.map((t) => (
              <button
                key={t.type}
                disabled={busy}
                onClick={() => add(t.type)}
                className={cn(
                  "cursor-pointer rounded-lg border border-border p-3 text-left transition-all",
                  "hover:border-primary/50 hover:bg-primary/5 hover:shadow-sm",
                )}
              >
                <span className="text-sm font-semibold">{t.label}</span>
                <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{t.description}</span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
