"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { fileUrl } from "@/lib/file-url";
import { cn, formatYear } from "@/lib/utils";

export type PickKind = "photos" | "events" | "stories" | "people" | "sponsors";

interface AnyRow {
  id: number;
  [k: string]: unknown;
}

const ENDPOINTS: Record<PickKind, string> = {
  photos: "/api/photos",
  events: "/api/timeline",
  stories: "/api/stories",
  people: "/api/people",
  sponsors: "/api/sponsors",
};

const TITLES: Record<PickKind, { title: string; meta: (r: AnyRow) => string }> = {
  photos: { title: "Pick photographs", meta: (r) => [r.year, r.contributor].filter(Boolean).join(" · ") },
  events: { title: "Pick timeline events", meta: (r) => String(r.year ?? "") },
  stories: { title: "Pick memories", meta: (r) => (r.submittedBy ? `Shared by ${r.submittedBy}` : "") },
  people: { title: "Pick people", meta: (r) => `${r.role ?? ""}${r.yearsInvolved ? ` · ${r.yearsInvolved}` : ""}` },
  sponsors: { title: "Pick sponsors", meta: (r) => String(r.sponsorshipPackage ?? "") },
};

interface Props {
  kind: PickKind;
  open: boolean;
  onClose: () => void;
  selected: number[];
  multi?: boolean;
  onPick: (ids: number[]) => void;
}

export function RecordPicker({ kind, open, onClose, selected, multi = true, onPick }: Props) {
  void open;
  const [rows, setRows] = useState<AnyRow[]>([]);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<number[]>(selected);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch(ENDPOINTS[kind])
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setRows(Array.isArray(data) ? data : []);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [kind]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => Object.values(r).some((v) => String(v ?? "").toLowerCase().includes(q)));
  }, [rows, query]);

  function toggle(id: number) {
    if (!multi) {
      setPicked([id]);
      return;
    }
    setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function confirm() {
    onPick(picked);
    onClose();
  }

  const meta = TITLES[kind];

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{meta.title}</DialogTitle>
          <DialogDescription>
            {multi ? "Select as many as you need — the page stays linked to the archive." : "Select one record."}
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter…"
            className="h-9 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus:border-ring focus:ring-2 focus:ring-ring/25 focus:outline-none"
          />
        </div>

        <div className="max-h-[50vh] overflow-y-auto rounded-md border border-border">
          {loading ? (
            <p className="p-6 text-center text-sm text-muted-foreground">Loading…</p>
          ) : filtered.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">Nothing found.</p>
          ) : (
            <ul className="divide-y divide-border">
              {filtered.map((r) => {
                const isPicked = picked.includes(r.id);
                const title =
                  kind === "people"
                    ? `${r.firstName ?? ""} ${r.lastName ?? ""}`.trim()
                    : String(r.title ?? r.businessName ?? `#${r.id}`);
                return (
                  <li key={r.id}>
                    <button
                      onClick={() => toggle(r.id)}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left transition-colors",
                        isPicked ? "bg-primary/5" : "hover:bg-secondary/60",
                      )}
                    >
                      {kind === "photos" && r.filepath ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={fileUrl(String(r.filepath ?? ""))}
                          alt=""
                          className="size-9 shrink-0 rounded object-cover"
                          onError={(e) => ((e.currentTarget as HTMLImageElement).style.visibility = "hidden")}
                        />
                      ) : null}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{title}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {meta.meta(r) || (r.year ? formatYear(Number(r.year)) : "")}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "flex size-5 shrink-0 items-center justify-center rounded border transition-colors",
                          isPicked ? "border-primary bg-primary text-primary-foreground" : "border-input",
                        )}
                      >
                        {isPicked && <Check className="size-3.5" strokeWidth={3} />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <DialogFooter>
          <span className="mr-auto self-center text-xs text-muted-foreground">{picked.length} selected</span>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={confirm}>Use {picked.length || ""} {multi ? "selected" : "selection"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
