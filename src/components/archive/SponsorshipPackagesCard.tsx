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

  /** Create or update and publish the agreed print-ad rates. */
  async function addStandardTiers() {
    setSeeding(true);
    try {
      const tiers: [string, number, number, string][] = [
        ["Eighth-page advert", 3000, 10, "One eighth-page advert in the anniversary programme. Print-ready artwork supplied by advertiser."],
        ["Quarter-page advert", 5500, 20, "One quarter-page advert in the anniversary programme. Print-ready artwork supplied by advertiser."],
        ["Half-page advert", 9000, 30, "One half-page advert in the anniversary programme. Print-ready artwork supplied by advertiser."],
        ["Full-page advert", 15000, 40, "One full-page advert in the anniversary programme. Print-ready artwork supplied by advertiser."],
        ["Inside cover advert", 20000, 50, "One premium inside-front or inside-back cover advert. Exact position subject to availability. Print-ready artwork supplied by advertiser."],
        ["Outside back cover advert", 25000, 60, "One premium outside-back-cover advert. Limited availability. Print-ready artwork supplied by advertiser."],
      ];
      for (const [name, price, sortOrder, benefits] of tiers) {
        const existing = initialRows.find((row) => String(row.name).toLowerCase() === name.toLowerCase());
        const res = await fetch(existing ? `${config.endpoint}/${existing.id}` : config.endpoint, {
          method: existing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, price, benefits, sortOrder, published: true }),
        });
        if (!res.ok) throw new Error(`Could not save ${name}`);
      }
      const obsoleteDrafts = initialRows.filter((row) => {
        const name = String(row.name).trim().toLowerCase();
        const isEmptyPlaceholder = ["gold", "silver", "bronze", "partner"].includes(name) && Number(row.price) === 0;
        return isEmptyPlaceholder || name === "team kit sponsor";
      });
      for (const row of obsoleteDrafts) {
        const res = await fetch(`${config.endpoint}/${row.id}`, { method: "DELETE" });
        if (!res.ok) throw new Error(`Could not remove obsolete offer: ${String(row.name)}`);
      }
      toast.success("Agreed advert rates published on the Sponsors page");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save the advert rates");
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
            Advert rates stay private until published. Every advertiser receives a mention in the programme and on the website.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={addStandardTiers} disabled={seeding}>
            <Plus className="size-4" />
            {seeding ? "Publishing…" : "Publish agreed advert rates"}
          </Button>
          <Button variant="outline" size="sm" onClick={openCreate}>
            <Plus className="size-4" /> Add advert option
          </Button>
        </div>
      </div>

      {initialRows.length === 0 ? (
        <div className="mt-3 rounded-lg border border-dashed border-border px-4 py-3">
          <p className="text-sm text-muted-foreground">No advert options defined yet. Publish the agreed rates to add the four advert sizes and premium cover placements.</p>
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
