"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormDialog } from "./FormDialog";
import { ENTITY_CONFIGS, MONTH_NAMES } from "@/lib/entities";
import { cn, decadeLabel } from "@/lib/utils";

type Row = Record<string, unknown>;

interface Props {
  rows: Row[];
}

export function TimelineView({ rows }: Props) {
  const router = useRouter();
  const [decade, setDecade] = useState<string>("all");
  const [editing, setEditing] = useState<Row | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);

  const config = ENTITY_CONFIGS.timeline;

  const decades = useMemo(() => {
    const set = new Set<string>();
    for (const r of rows) if (r.decade) set.add(String(r.decade));
    return Array.from(set).sort();
  }, [rows]);

  const filtered = useMemo(() => {
    const list = decade === "all" ? rows : rows.filter((r) => r.decade === decade);
    return [...list].sort((a, b) => {
      const ya = Number(a.year ?? 0);
      const yb = Number(b.year ?? 0);
      if (ya !== yb) return ya - yb;
      return Number(a.month ?? 0) - Number(b.month ?? 0);
    });
  }, [rows, decade]);

  function openNew() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(row: Row) {
    setEditing(row);
    setDialogOpen(true);
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete “${row.title}”?`)) return;
    const res = await fetch(`/api/timeline/${row.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Event deleted");
      router.refresh();
    } else toast.error("Delete failed");
  }

  async function toggleStar(row: Row) {
    const next = !row.includeInProgramme;
    const res = await fetch(`/api/timeline/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ includeInProgramme: next }),
    });
    if (res.ok) {
      toast.success(next ? "Added to Programme Assets" : "Removed from Programme Assets");
      router.refresh();
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-card px-6 py-3.5">
        <button
          onClick={() => setDecade("all")}
          className={cn(
            "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
            decade === "all"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-background text-muted-foreground hover:text-foreground",
          )}
        >
          All years
        </button>
        {decades.map((d) => (
          <button
            key={d}
            onClick={() => setDecade(d)}
            className={cn(
              "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              decade === d
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            {decadeLabel(d)}
          </button>
        ))}
        <span className="ml-2 text-xs text-muted-foreground">{filtered.length} entries</span>
        <div className="ml-auto">
          <Button size="sm" variant="gold" onClick={openNew}>
            <Plus className="size-4" /> Add event
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8">
        {filtered.length === 0 ? (
          <div className="mx-auto mt-10 max-w-md rounded-xl border border-dashed border-border bg-card p-10 text-center">
            <p className="text-sm text-muted-foreground">
              No events{decade !== "all" ? ` in ${decadeLabel(decade)}` : ""} yet. Every entry you add becomes part
              of the chronology — and can be printed in the programme.
            </p>
            <Button className="mt-4" size="sm" onClick={openNew}>
              <Plus className="size-4" /> Add the first event
            </Button>
          </div>
        ) : (
          <div className="relative mx-auto max-w-3xl">
            {/* spine */}
            <div className="absolute top-2 bottom-2 left-[86px] w-px bg-border" />

            {filtered.map((row) => {
              const isExpanded = expanded === row.id;
              return (
                <div key={String(row.id)} className="group relative mb-1 flex gap-0">
                  <div className="w-[86px] shrink-0 pt-3 text-right">
                    <div className="font-display text-2xl leading-none font-semibold tabular-nums text-foreground/85">
                      {row.year ? String(row.year) : "—"}
                    </div>
                    <div className="mt-1 text-[11px] text-muted-foreground">
                      {row.month ? MONTH_NAMES[Number(row.month) - 1] ?? "" : ""}
                    </div>
                  </div>

                  <div className="relative flex w-8 shrink-0 justify-center pt-5">
                    <span
                      className={cn(
                        "z-10 size-2.5 rounded-full ring-4 ring-background transition-colors",
                        row.featured ? "bg-gold" : row.includeInProgramme ? "bg-primary" : "bg-border",
                      )}
                    />
                  </div>

                  <button
                    onClick={() => setExpanded(isExpanded ? null : Number(row.id))}
                    className="flex-1 cursor-pointer rounded-xl border border-border bg-card px-4 py-3 text-left transition-all hover:border-primary/40 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-sm leading-snug font-semibold">{String(row.title)}</h3>
                        <p className={cn("mt-1 text-sm leading-relaxed text-muted-foreground", !isExpanded && "line-clamp-2")}>
                          {String(row.description)}
                        </p>
                        {row.source ? (
                          <p className="mt-1.5 text-xs text-muted-foreground/80 italic">Source: {String(row.source)}</p>
                        ) : null}
                      </div>
                      <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        <span
                          role="button"
                          tabIndex={0}
                          title={row.includeInProgramme ? "In Programme Assets" : "Add to Programme Assets"}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleStar(row);
                          }}
                          className={cn(
                            "cursor-pointer rounded-md p-1.5",
                            row.includeInProgramme ? "bg-gold/10 text-gold" : "text-muted-foreground hover:text-gold",
                          )}
                        >
                          <Star className={cn("size-4", Boolean(row.includeInProgramme) && "fill-current")} />
                        </span>
                        <span
                          role="button"
                          tabIndex={0}
                          title="Edit"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEdit(row);
                          }}
                          className="cursor-pointer rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
                        >
                          <Pencil className="size-4" />
                        </span>
                        <span
                          role="button"
                          tabIndex={0}
                          title="Delete"
                          onClick={(e) => {
                            e.stopPropagation();
                            remove(row);
                          }}
                          className="cursor-pointer rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary">{decadeLabel(String(row.decade ?? ""))}</Badge>
                      {row.featured ? <Badge variant="gold">Featured</Badge> : null}
                      {row.includeInProgramme ? <Badge variant="success">In programme</Badge> : null}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {dialogOpen && (
        <FormDialog config={config} row={editing} onClose={() => setDialogOpen(false)} onSaved={(r) => {
          setDialogOpen(false);
          setEditing(null);
          toast.success(r ? "Saved" : "");
          router.refresh();
        }} />
      )}
    </div>
  );
}
