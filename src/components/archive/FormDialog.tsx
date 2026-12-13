"use client";

import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { uploadFilesToBlob } from "@/lib/client-upload";
import type { EntityConfig, EntityField } from "@/lib/entities";
import { cn } from "@/lib/utils";

type Row = Record<string, unknown>;

interface Props {
  config: EntityConfig;
  row: Row | null; // null → create
  onClose: () => void;
  onSaved: (row: Row) => void;
}

function initialValues(config: EntityConfig, row: Row | null): Row {
  const values: Row = {};
  for (const f of config.fields) {
    if (row) {
      values[f.name] = row[f.name] ?? "";
    } else if (f.type === "checkbox") {
      values[f.name] = false;
    } else if (f.type === "money") {
      values[f.name] = "";
    } else {
      values[f.name] = f.defaultValue ?? "";
    }
  }
  return values;
}

export function FormDialog({ config, row, onClose, onSaved }: Props) {
  const [values, setValues] = useState<Row>(() => initialValues(config, row));
  const [files, setFiles] = useState<File[]>([]);
  const [blobReady, setBlobReady] = useState(false);
  const [uploadNote, setUploadNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isEdit = Boolean(row);
  const set = (name: string, v: unknown) => setValues((prev) => ({ ...prev, [name]: v }));

  // Ask the server whether direct-to-storage uploads are configured (a Blob
  // store is connected) — that enables multi-file selection in this dialog.
  useEffect(() => {
    let alive = true;
    fetch("/api/upload")
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d: { enabled?: boolean }) => {
        if (alive) setBlobReady(Boolean(d.enabled));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    for (const f of config.fields) {
      if (f.required && !String(values[f.name] ?? "").trim()) {
        setError(`${f.label} is required.`);
        return;
      }
    }
    setSaving(true);
    try {
      const hasFile = config.fields.some((f) => f.type === "file");
      const useMultipart = hasFile || config.upload;

      let data: Row = {};
      let created = 0;
      if (useMultipart) {
        const fd = new FormData();
        for (const f of config.fields) {
          const v = values[f.name];
          if (f.type === "file") continue;
          if (f.type === "checkbox") {
            fd.append(f.name, v ? "true" : "false");
            continue;
          }
          fd.append(f.name, v === null || v === undefined ? "" : String(v));
        }
        if (files.length > 0 && blobReady) {
          // Direct-to-storage: file bytes go straight to Vercel Blob and only
          // the resulting URLs ride along in these (tiny) requests.
          const uploaded = await uploadFilesToBlob(files, config.key, (d, total) =>
            setUploadNote(`Uploading ${d} of ${total} files…`),
          );
          if (isEdit || uploaded.length === 1) {
            const u = uploaded[0];
            fd.set("filepath", u.url);
            fd.set("originalFilename", u.originalFilename);
            fd.set("mimeType", u.mimeType);
            const r = await fetch(isEdit ? `${config.endpoint}/${row!.id}` : config.endpoint, {
              method: isEdit ? "PATCH" : "POST",
              body: fd,
            });
            data = (await r.json().catch(() => ({}))) as Row;
            if (!r.ok) throw new Error(String(data.error ?? `Request failed (${r.status})`));
          } else {
            // Bulk create: one archive record per uploaded file.
            for (let i = 0; i < uploaded.length; i++) {
              const u = uploaded[i];
              fd.set("filepath", u.url);
              fd.set("originalFilename", u.originalFilename);
              fd.set("mimeType", u.mimeType);
              const r = await fetch(config.endpoint, { method: "POST", body: fd });
              const body = (await r.json().catch(() => ({}))) as Row;
              if (!r.ok) {
                throw new Error(
                  String(body.error ?? `Upload ${i + 1} of ${uploaded.length} failed (${r.status})`),
                );
              }
              data = body;
              created = i + 1;
            }
          }
        } else {
          if (files[0]) fd.append("file", files[0]);
          const r = await fetch(isEdit ? `${config.endpoint}/${row!.id}` : config.endpoint, {
            method: isEdit ? "PATCH" : "POST",
            body: fd,
          });
          data = (await r.json().catch(() => ({}))) as Row;
          if (!r.ok) throw new Error(String(data.error ?? `Request failed (${r.status})`));
        }
      } else {
        const body: Row = {};
        for (const f of config.fields) {
          if (f.type === "checkbox") body[f.name] = Boolean(values[f.name]);
          else if (f.type === "money") body[f.name] = Math.round(Number(values[f.name] || 0) * 100);
          else if (f.type === "number" || f.type === "year" || f.type === "month") {
            const n = String(values[f.name] ?? "").trim();
            body[f.name] = n === "" ? null : Number(n);
          } else body[f.name] = values[f.name] ?? "";
        }
        const r = await fetch(isEdit ? `${config.endpoint}/${row!.id}` : config.endpoint, {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        data = (await r.json().catch(() => ({}))) as Row;
        if (!r.ok) throw new Error(String(data.error ?? `Request failed (${r.status})`));
      }

      if (created > 1) toast.success(`Added ${created} ${config.plural}`);
      onSaved(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  function renderField(f: EntityField) {
    const common = "mt-1.5";
    switch (f.type) {
      case "textarea":
        return (
          <Textarea
            key={f.name}
            className={cn(common, "min-h-28")}
            placeholder={f.placeholder}
            value={String(values[f.name] ?? "")}
            onChange={(e) => set(f.name, e.target.value)}
          />
        );
      case "select":
        return (
          <Select
            key={f.name}
            className={common}
            value={String(values[f.name] ?? "")}
            onChange={(e) => set(f.name, e.target.value)}
          >
            <option value="">{f.placeholder ?? "Select…"}</option>
            {f.options?.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        );
      case "checkbox":
        return null;
      case "file":
        return (
          <div key={f.name} className={cn(common, "flex items-center gap-3")}>
            <Input
              type="file"
              accept={f.accept}
              multiple={config.uploadMultiple && blobReady}
              className="cursor-pointer"
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
            />
            {files.length > 1 ? (
              <span className="shrink-0 text-xs text-muted-foreground">
                {files.length} files selected
              </span>
            ) : files.length === 1 ? (
              <span className="shrink-0 truncate text-xs text-muted-foreground">
                {files[0].name}
              </span>
            ) : row && String(row.filepath ?? row.logo ?? "") ? (
              <span className="shrink-0 text-xs text-muted-foreground">current file kept</span>
            ) : null}
          </div>
        );
      case "money":
        return (
          <div key={f.name} className={cn(common, "relative")}>
            <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground">£</span>
            <Input
              type="number"
              min={0}
              step="1"
              className="pl-7"
              placeholder={f.placeholder ?? "0"}
              value={String(values[f.name] ?? "")}
              onChange={(e) => set(f.name, e.target.value)}
            />
          </div>
        );
      default:
        return (
          <Input
            key={f.name}
            type={f.type === "number" || f.type === "year" || f.type === "month" ? "number" : "text"}
            className={common}
            placeholder={f.placeholder}
            value={String(values[f.name] ?? "")}
            onChange={(e) => set(f.name, e.target.value)}
          />
        );
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? `Edit ${config.singular.toLowerCase()}` : `Add ${config.singular.toLowerCase()}`}
          </DialogTitle>
          <DialogDescription>{config.description}</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="grid grid-cols-1 gap-x-4 gap-y-3.5 sm:grid-cols-2">
          {config.fields.map((f) =>
            f.type === "checkbox" ? (
              <div
                key={f.name}
                className={cn(
                  "flex items-start gap-2.5 rounded-lg border border-border bg-secondary/40 px-3 py-2.5",
                  f.span === 2 && "sm:col-span-2",
                  f.name === "includeInProgramme" && "border-gold/40 bg-gold/5",
                )}
              >
                <Checkbox
                  checked={Boolean(values[f.name])}
                  onCheckedChange={(v) => set(f.name, v === true)}
                  className="mt-0.5"
                />
                <div>
                  <Label
                    className={cn(
                      "cursor-pointer normal-case",
                      f.name === "includeInProgramme" && "text-gold-foreground",
                    )}
                    onClick={() => set(f.name, !values[f.name])}
                  >
                    {f.label}
                  </Label>
                  {f.help && <p className="mt-0.5 text-xs leading-snug font-normal text-muted-foreground">{f.help}</p>}
                </div>
              </div>
            ) : (
              <div key={f.name} className={cn(f.span === 2 && "sm:col-span-2")}>
                <Label>
                  {f.label}
                  {f.required && <span className="ml-0.5 text-destructive">*</span>}
                </Label>
                {renderField(f)}
                {f.help && <p className="mt-1 text-xs text-muted-foreground">{f.help}</p>}
              </div>
            ),
          )}

          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive sm:col-span-2">
              {error}
            </div>
          )}

          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              {saving && uploadNote
                ? uploadNote
                : isEdit
                  ? "Save changes"
                  : `Add ${config.singular.toLowerCase()}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
