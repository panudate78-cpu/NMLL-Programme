"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Gem, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { FormDialog } from "./FormDialog";
import { ENTITY_CONFIGS, priceLabel, type EntityConfig } from "@/lib/entities";

type Row = Record<string, unknown>;

const config: EntityConfig = ENTITY_CONFIGS.sponsorshipPackages;

interface Props {
  initialRows: Row[];
}

/**
 * Reference card at the top of the admin Sponsors page: what each
 * sponsorship tier offers and costs. Internal only — never rendered
 * on the public site. Edits go through the shared FormDialog and the
 * /api/sponsorship-packages endpoint.
 */
export function SponsorshipPackagesCard({ initialRows }: Props) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [seeding, setSeeding] = useState(false);

  function openCreate() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(row: Row) {
    setEditing(row);
    setDialogOpen(true);
  }

  function closeDialog(saved?: Row) {
    setDialogOpen(false);
    const wasEdit = Boolean(editing);
    setEditing(null);
    if (saved) {
      toast.success(wasEdit ? "Changes saved" : "Package added");
      router.refresh();
    }
  }

  async function remove(row: Row) {
    const label = String(row.name ?? "this package");
    if (!window.confirm(`Delete “${label}”? This cannot be undone.`)) return;
    const res = await fetch(`${config.endpoint}/${row.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Deleted");
      router.refresh();
    } else {
      toast.error("Delete failed");
    }
  }

  /** One-click setup of the four standard tiers (prices/benefits left to fill in). */
  async function addStandardTiers() {
    setSeeding(true);
    try {
      const tiers: [string, number][] = [
        ["Gold", 10],
        ["Silver", 20],
        ["Bronze", 30],
        ["Partner", 40],
      ];
      for (const [name, sortOrder] of tiers) {
        const res = await fetch(config.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, price: 0, benefits: "", sortOrder }),
        });
        if (!res.ok) throw new Error(`Could not add ${name}`);
      }
      toast.success("Added Gold, Silver, Bronze and Partner");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not add the standard tiers");
    } finally {
      setSeeding(false);
    }
  }

  return (
    <section className="border-b border-border bg-card px-6 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-base font-semibold">
            <Gem className="size-4 text-gold-foreground" aria-hidden />
            Sponsorship packages
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            What each tier offers and costs — internal reference, never shown on the public site.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={openCreate}>
          <Plus className="size-4" /> Add package
        </Button>
      </div>

      {initialRows.length === 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-border px-4 py-3">
          <p className="text-sm text-muted-foreground">No packages defined yet.</p>
          <Button size="sm" onClick={addStandardTiers} disabled={seeding}>
            <Plus className="size-4" />
            {seeding ? "Adding…" : "Add Gold, Silver, Bronze & Partner"}
          </Button>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {initialRows.map((row) => {
            const benefits = String(row.benefits ?? "")
              .split("\n")
              .map((b) => b.trim())
              .filter(Boolean);
            const pence = Number(row.price ?? 0);
            return (
              <div
                key={String(row.id)}
                className="flex flex-col rounded-lg border border-border bg-background p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold">{String(row.name)}</span>
                  <div className="flex gap-1">
                    <button
                      title="Edit"
                      onClick={() => openEdit(row)}
                      className="cursor-pointer rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      title="Delete"
                      onClick={() => remove(row)}
                      className="cursor-pointer rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
                <div
                  className={
                    pence > 0
                      ? "mt-1 text-lg font-semibold"
                      : "mt-1 text-sm text-muted-foreground/60"
                  }
                >
                  {pence > 0 ? priceLabel(pence) : "Price not set"}
                </div>
                {benefits.length > 0 ? (
                  <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                    {benefits.map((b) => (
                      <li key={b} className="flex gap-1.5">
                        <span aria-hidden>•</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground/60">No benefits listed yet.</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {dialogOpen && (
        <FormDialog
          config={config}
          row={editing}
          onClose={() => closeDialog()}
          onSaved={(r) => closeDialog(r)}
        />
      )}
    </section>
  );
}
