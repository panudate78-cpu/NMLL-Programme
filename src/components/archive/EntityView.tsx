"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Pencil, Plus, Star, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyRow, TBody, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { FormDialog } from "./FormDialog";
import { ENTITY_CONFIGS, type EntityConfig, type EntityKey } from "@/lib/entities";
import { fileUrl } from "@/lib/file-url";
import { cn, formatMoney, truncate } from "@/lib/utils";

type Row = Record<string, unknown>;

interface Props {
  /** Which collection to manage — the config (with its functions) stays
   *  client-side; only plain data crosses the server/client boundary. */
  entityKey: EntityKey;
  rows: Row[];
}

function CellValue({ row, name, render, config }: { row: Row; name: string; render?: string; config: EntityConfig }) {
  const value = row[name];

  if (render === "year") {
    return <span className="tabular-nums text-muted-foreground">{value ? String(value) : "—"}</span>;
  }
  if (render === "money") {
    return <span className="tabular-nums">{formatMoney(Number(value ?? 0))}</span>;
  }
  if (render === "badge") {
    if (name === "tags") {
      const tags = String(value ?? "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 3);
      if (!tags.length) return <span className="text-muted-foreground">—</span>;
      return (
        <div className="flex flex-wrap gap-1">
          {tags.map((t) => (
            <Badge key={t} variant="secondary">
              {t}
            </Badge>
          ))}
        </div>
      );
    }
    if (!value) return <span className="text-muted-foreground">—</span>;
    if (name === "visibility") {
      const label = {
        admin_only: "Admin Only",
        programme: "Programme Only",
        future_public: "Future Public",
      }[String(value)] ?? String(value);
      const variant = value === "future_public" ? "success" : value === "programme" ? "gold" : "secondary";
      return <Badge variant={variant}>{label}</Badge>;
    }
    if (name === "documentType") {
      const label = { newspaper: "Newspaper", programme: "Programme", "team-sheet": "Team sheet", "sponsor-info": "Sponsor info", "volunteer-info": "Volunteer info", other: "Other" }[
        String(value)
      ] ?? String(value);
      return <Badge variant="navy">{label}</Badge>;
    }
    return <Badge variant="outline">{String(value)}</Badge>;
  }
  if (render === "status") {
    const on = Boolean(value);
    return (
      <Badge variant={on ? "success" : "secondary"}>{on ? "Yes" : "No"}</Badge>
    );
  }
  if (render === "excerpt") {
    return <span className="block max-w-md text-muted-foreground">{truncate(String(value ?? ""), 90)}</span>;
  }
  if (name === "name" && (row.firstName || row.lastName)) {
    return (
      <span className="font-medium">
        {`${row.firstName ?? ""} ${row.lastName ?? ""}`.trim()}
      </span>
    );
  }
  if (name === config.titleField) {
    return <span className="font-medium">{String(value ?? "")}</span>;
  }
  if (value === null || value === undefined || value === "") return <span className="text-muted-foreground">—</span>;
  return <span>{String(value)}</span>;
}

export function EntityView({ entityKey, rows }: Props) {
  const config = ENTITY_CONFIGS[entityKey];
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const editId = searchParams.get("edit");
  const wantsNew = searchParams.get("new");
  const initialEdit = editId ? (rows.find((r) => String(r.id) === editId) ?? null) : null;
  const [dialogOpen, setDialogOpen] = useState(Boolean(initialEdit || wantsNew));
  const [editing, setEditing] = useState<Row | null>(initialEdit);

  useEffect(() => {
    if (wantsNew) router.replace(`/archive/${config.key}`, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => Object.values(r).some((v) => String(v ?? "").toLowerCase().includes(q)));
  }, [rows, query]);

  function closeDialog(saved?: Row) {
    setDialogOpen(false);
    setEditing(null);
    if (saved) {
      toast.success(editing ? "Changes saved" : `${config.singular} added`);
      router.refresh();
    }
    if (searchParams.get("edit")) router.replace(`/archive/${config.key}`, { scroll: false });
  }

  async function remove(row: Row) {
    const label = String(row[config.titleField] ?? "this item");
    if (!window.confirm(`Delete “${label}”? This cannot be undone.`)) return;
    const res = await fetch(`${config.endpoint}/${row.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Deleted");
      router.refresh();
    } else {
      toast.error("Delete failed");
    }
  }

  async function toggleProgramme(row: Row) {
    const next = !row.includeInProgramme;
    const res = await fetch(`${config.endpoint}/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ includeInProgramme: next }),
    });
    if (res.ok) {
      toast.success(next ? "Added to Programme Assets" : "Removed from Programme Assets");
      router.refresh();
    } else {
      toast.error("Update failed");
    }
  }

  const isGrid = config.view === "grid";

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-card px-6 py-3.5">
        <div className="relative">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Filter ${config.plural.toLowerCase()}…`}
            className="h-9 w-56 rounded-md border border-input bg-background px-3 text-sm focus:border-ring focus:ring-2 focus:ring-ring/25 focus:outline-none"
          />
        </div>
        <span className="text-xs text-muted-foreground">
          {filtered.length} of {rows.length}
        </span>
        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="size-4" /> Add {config.singular.toLowerCase()}
          </Button>
          {config.upload && (
            <Button
              variant="gold"
              size="sm"
              onClick={() => {
                setEditing(null);
                setDialogOpen(true);
              }}
            >
              <Upload className="size-4" /> Upload
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {rows.length === 0 ? (
          <div className="mx-auto mt-16 max-w-md rounded-xl border border-dashed border-border bg-card p-10 text-center">
            <config.icon className="mx-auto size-8 text-muted-foreground/60" />
            <p className="mt-3 text-sm text-muted-foreground">{config.emptyHint}</p>
            <Button
              className="mt-4"
              size="sm"
              onClick={() => {
                setEditing(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="size-4" /> Add {config.singular.toLowerCase()}
            </Button>
          </div>
        ) : isGrid ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {filtered.map((row) => (
              <div
                key={String(row.id)}
                className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
              >
                <button
                  className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-muted"
                  onClick={() => {
                    setEditing(row);
                    setDialogOpen(true);
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={fileUrl(String(row.filepath ?? ""))}
                    alt={String(row.title ?? "")}
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = "none";
                    }}
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent px-3 pt-6 pb-2 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="text-xs font-medium text-white">Edit</span>
                    <Pencil className="size-3.5 text-white" />
                  </div>
                </button>
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="line-clamp-2 text-sm font-medium leading-snug">{String(row.title)}</h3>
                    <button
                      title={row.includeInProgramme ? "In Programme Assets" : "Add to Programme Assets"}
                      onClick={() => toggleProgramme(row)}
                      className={cn(
                        "mt-0.5 shrink-0 cursor-pointer rounded p-1 transition-colors",
                        Boolean(row.includeInProgramme)
                          ? "text-gold"
                          : "text-muted-foreground/40 hover:text-gold",
                      )}
                    >
                      <Star className={cn("size-4", Boolean(row.includeInProgramme) && "fill-current")} />
                    </button>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{config.subtitle(row)}</p>
                  <div className="mt-2.5 flex items-center justify-between">
                    <Badge variant={row.featured ? "gold" : "secondary"}>
                      {row.featured ? "Featured" : "Archive"}
                    </Badge>
                    <button
                      onClick={() => remove(row)}
                      className="cursor-pointer rounded p-1 text-muted-foreground/50 opacity-0 transition-all group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <Table>
              <THead>
                <TR className="hover:bg-transparent">
                  {config.columns.map((c) => (
                    <TH key={c.name}>{c.label}</TH>
                  ))}
                  <TH className="w-28 text-right">Actions</TH>
                </TR>
              </THead>
              <TBody>
                {filtered.length === 0 ? (
                  <EmptyRow colSpan={config.columns.length + 1}>No matches for “{query}”.</EmptyRow>
                ) : (
                  filtered.map((row) => (
                    <TR key={String(row.id)}>
                      {config.columns.map((c) => (
                        <TD key={c.name}>
                          <CellValue row={row} name={c.name} render={c.render} config={config} />
                        </TD>
                      ))}
                      <TD>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            title={row.includeInProgramme ? "In Programme Assets" : "Add to Programme Assets"}
                            onClick={() => toggleProgramme(row)}
                            className={cn(
                              "cursor-pointer rounded-md p-1.5 transition-colors",
                              Boolean(row.includeInProgramme)
                                ? "bg-gold/10 text-gold"
                                : "text-muted-foreground/50 hover:bg-gold/10 hover:text-gold",
                            )}
                          >
                            <Star className={cn("size-4", Boolean(row.includeInProgramme) && "fill-current")} />
                          </button>
                          <button
                            title="Edit"
                            onClick={() => {
                              setEditing(row);
                              setDialogOpen(true);
                            }}
                            className="cursor-pointer rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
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
                      </TD>
                    </TR>
                  ))
                )}
              </TBody>
            </Table>
          </div>
        )}
      </div>

      {dialogOpen && (
        <FormDialog config={config} row={editing} onClose={() => closeDialog()} onSaved={(r) => closeDialog(r)} />
      )}
    </div>
  );
}
