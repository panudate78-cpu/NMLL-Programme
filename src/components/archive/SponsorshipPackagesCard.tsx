"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Gem, Pencil, Plus, Trash2 } from "lucide-react";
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
 * Admin advert-rate card. Packages are private drafts until individually
 * published to the public Sponsors page. Edits use the shared FormDialog and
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

  async function togglePublished(row: Row) {
    const currentlyPublished = Number(row.published) === 1;
    const res = await fetch(`${config.endpoint}/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !currentlyPublished }),
    });
    if (res.ok) {
      toast.success(currentlyPublished ? "Package moved to draft" : "Package published on the Sponsors page");
      router.refresh();
    } else {
      toast.error("Could not update publication status");
    }
  }

  /** One-click draft setup of four suggested print-ad sizes and prices. */
  async function addStandardTiers() {
    setSeeding(true);
    try {
      const tiers: [string, number, number, string][] = [
        ["Eighth-page advert", 2500, 10, "One eighth-page programme advert; print-ready artwork supplied by sponsor."],
        ["Quarter-page advert", 4000, 20, "One quarter-page programme advert; print-ready artwork supplied by sponsor."],
        ["Half-page advert", 6500, 30, "One half-page programme advert; print-ready artwork supplied by sponsor."],
        ["Full-page advert", 10000, 40, "One full-page programme advert; print-ready artwork supplied by sponsor."],
        ["Team kit sponsor", 30000, 50, "£300 team-kit sponsorship. Design follows the team's colours and is agreed with the league in person or by phone, with WhatsApp design previews; logo placement and production timing are confirmed directly."],
      ];
      for (const [name, price, sortOrder, benefits] of tiers) {
        const res = await fetch(config.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, price, benefits, sortOrder }),
        });
        if (!res.ok) throw new Error(`Could not add ${name}`);
      }
      toast.success("Added four advert sizes and £300 team-kit sponsorship as private drafts");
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
            Programme advert sizes & prices
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Drafts stay private. Use Publish when a price and its benefits are ready for the public Sponsors page.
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
            {seeding ? "Adding…" : "Add suggested adverts & team kit (£25–£300)"}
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
                  <div className="min-w-0">
                    <span className="text-sm font-semibold">{String(row.name)}</span>
                    <span
                      className={`mt-1 block text-[11px] font-semibold uppercase tracking-wide ${Number(row.published) === 1 ? "text-emerald-700" : "text-muted-foreground"}`}
                    >
                      {Number(row.published) === 1 ? "Published" : "Draft"}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <button
                      title={Number(row.published) === 1 ? "Unpublish" : "Publish"}
                      aria-label={`${Number(row.published) === 1 ? "Unpublish" : "Publish"} ${String(row.name)}`}
                      onClick={() => togglePublished(row)}
                      className="cursor-pointer rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      {Number(row.published) === 1 ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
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
