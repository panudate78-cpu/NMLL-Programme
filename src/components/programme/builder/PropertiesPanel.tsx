"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bold, ChevronDown, ChevronUp, ImagePlus, Italic, Loader2, Plus, Sparkles, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { uploadFilesToBlob } from "@/lib/client-upload";
import { RecordPicker, type PickKind } from "./pickers";
import { ADVERT_SLOT_SIZES, PAGE_TYPES, SECTION_LABELS, type ProgrammePage, type Section, type SectionKind } from "@/lib/programme/sections";
import type { ResolvedPage } from "@/lib/programme/resolve";


interface Props {
  programme: {
    id: number;
    title: string;
    subtitle: string;
    year: number;
    edition: string;
  };
  page: ProgrammePage | null;
  /** Preview-resolved copy of the same page (for showing chosen photos). */
  previewPage: ResolvedPage | null;
  sectionIndex: number | null;
  availableDecades: string[];
  onSectionMove: (pageId: number, index: number, dir: -1 | 1) => void;
  onSectionDelete: (pageId: number, index: number) => void;
  onPageDelete: (pageId: number) => void;
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {hint && <p className="text-xs leading-snug text-muted-foreground">{hint}</p>}
    </div>
  );
}

const SECTION_PICKER_KIND: Partial<Record<SectionKind, PickKind>> = {
  photo: "photos",
  "photo-grid": "photos",
  timeline: "events",
  story: "stories",
  "people-list": "people",
  "sponsor-grid": "sponsors",
  "sponsor-list": "sponsors",
};

export function PropertiesPanel({
  programme,
  page,
  previewPage,
  sectionIndex,
  availableDecades,
  onSectionMove,
  onSectionDelete,
  onPageDelete,
}: Props) {
  const router = useRouter();
  const section = page && sectionIndex !== null ? page.sections[sectionIndex] : null;
  const resolvedSection =
    previewPage && sectionIndex !== null ? previewPage.sections[sectionIndex] ?? null : null;

  const [pickerOpen, setPickerOpen] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [draft, setDraft] = useState<Section["data"] | null>(() =>
    section ? (JSON.parse(JSON.stringify(section.data)) as Section["data"]) : null,
  );
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  function patchSection(next: Section["data"]) {
    setDraft(next);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    const sectionId = section?.sectionId;
    if (!sectionId) return;
    saveTimer.current = setTimeout(async () => {
      const res = await fetch(`/api/sections/${sectionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: next }),
      }).catch(() => null);
      if (res && res.ok) router.refresh();
    }, 650);
  }

  function set(key: string, value: unknown) {
    if (!draft) return;
    patchSection({ ...(draft as Record<string, unknown>), [key]: value } as Section["data"]);
  }

  async function patchPage(body: Record<string, unknown>) {
    if (!page) return;
    const res = await fetch(`/api/pages/${page.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) router.refresh();
    else toast.error("Could not save page");
  }

  async function patchProgramme(body: Record<string, unknown>) {
    const res = await fetch(`/api/programmes/${programme.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) router.refresh();
    else toast.error("Could not save programme");
  }

  // ─── No selection: programme settings ────────────────────────────────────
  if (!page) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="font-display text-sm font-semibold">Programme settings</h2>
          <p className="text-xs text-muted-foreground">Select a page to edit its content.</p>
        </div>
        <Field label="Title">
          <Input defaultValue={programme.title} onBlur={(e) => patchProgramme({ title: e.target.value })} />
        </Field>
        <Field label="Subtitle">
          <Textarea
            className="min-h-16"
            defaultValue={programme.subtitle}
            onBlur={(e) => patchProgramme({ subtitle: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Edition">
            <Input defaultValue={programme.edition} onBlur={(e) => patchProgramme({ edition: e.target.value })} />
          </Field>
          <Field label="Year">
            <Input
              type="number"
              defaultValue={programme.year}
              onBlur={(e) => patchProgramme({ year: Number(e.target.value) })}
            />
          </Field>
        </div>
        <div className="rounded-lg border border-gold/30 bg-gold/5 p-3">
          <p className="text-xs leading-relaxed text-muted-foreground">
            <strong className="text-gold-foreground">Tip:</strong> use <em>Generate</em> in the toolbar to draft
            decades, sponsors, timeline and memories straight from the archive.
          </p>
        </div>
      </div>
    );
  }

  // ─── Page properties ─────────────────────────────────────────────────────
  if (sectionIndex === null || !section || !draft) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-semibold">Page</h2>
            <p className="text-xs text-muted-foreground">Page {page.position + 1}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onPageDelete(page.id)}
          >
            <Trash2 className="size-3.5" /> Delete
          </Button>
        </div>

        <Field label="Page title">
          <Input value={page.title} onChange={(e) => void patchPage({ title: e.target.value })} />
        </Field>
        <Field label="Subtitle / kicker">
          <Input
            value={page.subtitle}
            placeholder="e.g. 1970s"
            onChange={(e) => void patchPage({ subtitle: e.target.value })}
          />
        </Field>
        <Field label="Page type">
          <Select value={page.pageType} onChange={(e) => void patchPage({ pageType: e.target.value })}>
            {PAGE_TYPES.map((t) => (
              <option key={t.type} value={t.type}>
                {t.label}
              </option>
            ))}
          </Select>
        </Field>
        <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
          <div>
            <Label className="normal-case">Show page number</Label>
          </div>
          <Checkbox
            checked={page.showPageNumber}
            onCheckedChange={(v) => void patchPage({ showPageNumber: v === true })}
          />
        </div>

        {page.generatedFrom && (
          <div className="rounded-lg border border-primary/25 bg-primary/5 p-3">
            <p className="flex items-center gap-1.5 text-xs font-medium text-primary">
              <Sparkles className="size-3.5" /> Auto-generated
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              From “{page.generatedFrom}”. Content stays linked to the archive — edits flow through automatically.
            </p>
          </div>
        )}

        <div className="border-t border-border pt-4">
          <Label className="normal-case">Sections on this page ({page.sections.length})</Label>
          <p className="mt-1 text-xs text-muted-foreground">Click a block on the page to edit it here.</p>
        </div>
      </div>
    );
  }

  // ─── Section properties ──────────────────────────────────────────────────
  const d = draft as Record<string, unknown>;

  function formatBody(prefix: string, suffix: string) {
    const textarea = bodyTextareaRef.current;
    const body = String(d.body ?? "");
    const start = textarea?.selectionStart ?? body.length;
    const end = textarea?.selectionEnd ?? body.length;
    const selected = body.slice(start, end);
    const next = `${body.slice(0, start)}${prefix}${selected}${suffix}${body.slice(end)}`;
    set("body", next);
    requestAnimationFrame(() => {
      textarea?.focus();
      const selectionStart = start + prefix.length;
      textarea?.setSelectionRange(selectionStart, selectionStart + selected.length);
    });
  }

  async function uploadAndAttachPhoto(file: File) {
    if (photoUploading || section?.kind !== "photo") return;
    setPhotoUploading(true);
    try {
      const [uploaded] = await uploadFilesToBlob([file], "photos");
      const title = file.name.replace(/\.[^.]+$/, "").trim() || "Programme photograph";
      const form = new FormData();
      form.set("title", title);
      form.set("filepath", uploaded.url);
      form.set("originalFilename", uploaded.originalFilename);
      form.set("mimeType", uploaded.mimeType);
      form.set("includeInProgramme", "true");
      form.set("visibility", "programme");

      const response = await fetch("/api/photos", { method: "POST", body: form });
      const created = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(String(created.error ?? "Photo upload failed"));
      if (!Number(created.id)) throw new Error("Photo was uploaded but no archive record was returned");

      patchSection({ ...(draft as object), photoId: Number(created.id), src: "" } as Section["data"]);
      toast.success("Photo uploaded, added to the archive and attached to this block");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not upload photo");
    } finally {
      setPhotoUploading(false);
      if (photoInputRef.current) photoInputRef.current.value = "";
    }
  }

  const pickKind = SECTION_PICKER_KIND[section.kind];
  const idsField =
    section.kind === "photo"
      ? null
      : section.kind === "photo-grid" || section.kind === "timeline" || section.kind === "story"
        ? section.kind === "timeline"
          ? "eventIds"
          : section.kind === "story"
            ? "storyIds"
            : "photoIds"
        : section.kind === "people-list"
          ? "personIds"
          : "sponsorIds";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-sm font-semibold">{SECTION_LABELS[section.kind]}</h2>
          <p className="text-xs text-muted-foreground">Block {sectionIndex + 1} of {page.sections.length}</p>
        </div>
        <div className="flex items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            disabled={sectionIndex === 0}
            onClick={() => onSectionMove(page.id, sectionIndex, -1)}
            title="Move up"
          >
            <ChevronUp className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            disabled={sectionIndex === page.sections.length - 1}
            onClick={() => onSectionMove(page.id, sectionIndex, 1)}
            title="Move down"
          >
            <ChevronDown className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onSectionDelete(page.id, sectionIndex)}
            title="Remove block"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      {section.kind === "text" && (
        <>
          <Field label="Heading">
            <Input value={String(d.heading ?? "")} onChange={(e) => set("heading", e.target.value)} />
          </Field>
          <Field label="Subheading">
            <Input
              value={String(d.subheading ?? "")}
              onChange={(e) => set("subheading", e.target.value)}
              placeholder="Optional kicker"
            />
          </Field>
          <Field label="Body" hint="Blank lines create vertical space in the preview and PDF. Add more blank lines for larger gaps. Select text and use B or I to format it.">
            <div className="flex gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Bold selected text"
                title="Bold"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => formatBody("**", "**")}
              >
                <Bold className="size-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Italic selected text"
                title="Italic"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => formatBody("*", "*")}
              >
                <Italic className="size-4" />
              </Button>
            </div>
            <Textarea
              ref={bodyTextareaRef}
              className="min-h-40"
              value={String(d.body ?? "")}
              onChange={(e) => set("body", e.target.value)}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Body size">
              <Select value={String(d.bodyFontSize ?? 9.5)} onChange={(e) => set("bodyFontSize", Number(e.target.value))}>
                <option value="8">Small (8 pt)</option><option value="9.5">Normal (9.5 pt)</option>
                <option value="11">Large (11 pt)</option><option value="13">Extra large (13 pt)</option>
                <option value="16">Display (16 pt)</option>
              </Select>
            </Field>
            <Field label="Heading size">
              <Select value={String(d.headingFontSize ?? 24)} onChange={(e) => set("headingFontSize", Number(e.target.value))}>
                <option value="16">Small (16 pt)</option><option value="20">Medium (20 pt)</option>
                <option value="24">Large (24 pt)</option><option value="28">Extra large (28 pt)</option>
                <option value="32">Display (32 pt)</option>
              </Select>
            </Field>
            <Field label="Font style">
              <Select value={String(d.fontFamily ?? "sans")} onChange={(e) => set("fontFamily", e.target.value)}>
                <option value="sans">Clean sans-serif</option><option value="serif">Classic serif</option>
              </Select>
            </Field>
            <Field label="Line spacing">
              <Select value={String(d.lineSpacing ?? "normal")} onChange={(e) => set("lineSpacing", e.target.value)}>
                <option value="compact">Compact</option><option value="normal">Normal</option><option value="relaxed">Relaxed</option>
              </Select>
            </Field>
            <Field label="Align">
              <Select
                value={String(d.align ?? "left")}
                onChange={(e) => set("align", e.target.value)}
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
              </Select>
            </Field>
            <Field label="Drop cap">
              <div className="flex h-9 items-center">
                <Checkbox
                  checked={Boolean(d.dropCap)}
                  onCheckedChange={(v) => set("dropCap", v === true)}
                />
              </div>
            </Field>
          </div>
        </>
      )}

      {section.kind === "quote" && (
        <>
          <Field label="Quote">
            <Textarea
              className="min-h-24"
              value={String(d.text ?? "")}
              onChange={(e) => set("text", e.target.value)}
            />
          </Field>
          <Field label="Attribution">
            <Input
              value={String(d.attribution ?? "")}
              onChange={(e) => set("attribution", e.target.value)}
              placeholder="— Name"
            />
          </Field>
        </>
      )}

      {section.kind === "photo" && (
        <>
          {page && ["cover", "back-cover"].includes(page.pageType) && (
            <div className="flex items-start gap-2 rounded-lg border border-gold/35 bg-gold/5 p-3">
              <Checkbox checked={Boolean(d.fullBleed)} onCheckedChange={(value) => set("fullBleed", value === true)} className="mt-0.5" />
              <div>
                <Label className="normal-case">Use as full-page cover artwork</Label>
                <p className="mt-0.5 text-xs leading-snug text-muted-foreground">Removes the page margins and title treatment. Best for a complete, print-ready cover design.</p>
              </div>
            </div>
          )}
          <div className="rounded-lg border border-border p-3">
            {resolvedSection?.photos[0] ? (
              <div className="space-y-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolvedSection.photos[0].src}
                  alt=""
                  className="h-28 w-full rounded object-cover"
                  onError={(e) => ((e.currentTarget as HTMLImageElement).style.display = "none")}
                />
                <p className="text-xs text-muted-foreground">{resolvedSection.photos[0].title}</p>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">No photograph selected.</p>
            )}
            <div className="mt-2 grid gap-2">
              <Button variant="outline" size="sm" className="w-full" onClick={() => setPickerOpen(true)}>
                <Star className="size-3.5" /> Choose from archive
              </Button>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void uploadAndAttachPhoto(file);
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                disabled={photoUploading}
                onClick={() => photoInputRef.current?.click()}
              >
                {photoUploading ? <Loader2 className="size-3.5 animate-spin" /> : <ImagePlus className="size-3.5" />}
                {photoUploading ? "Uploading photo…" : "Upload a photo"}
              </Button>
              <p className="text-xs text-muted-foreground">Uploads to Photos and marks the image for programme use.</p>
            </div>
          </div>
          <Field label="Caption">
            <Input value={String(d.caption ?? "")} onChange={(e) => set("caption", e.target.value)} />
          </Field>
          <Field label="Credit">
            <Input
              value={String(d.credit ?? "")}
              onChange={(e) => set("credit", e.target.value)}
              placeholder="Photo: …"
            />
          </Field>
          <Field label="Image fit" hint="Use Fit whole photo to show the entire image without cropping.">
            <Select value={String(d.fit ?? "cover")} onChange={(e) => set("fit", e.target.value)}>
              <option value="cover">Fill frame (may crop)</option>
              <option value="contain">Fit whole photo</option>
            </Select>
          </Field>
          <Field label="Height (mm)" hint="This sets the photo frame height in the preview and print PDF.">
            <Input
              type="number"
              value={String(d.height ?? 90)}
              onChange={(e) => set("height", Number(e.target.value))}
            />
          </Field>
        </>
      )}

      {section.kind === "photo-grid" && (
        <>
          <Field label="Photos come from">
            <Select
              value={String(d.source ?? "programme-assets")}
              onChange={(e) => set("source", e.target.value)}
            >
              <option value="programme-assets">Programme Assets (ticked items)</option>
              <option value="decade">A decade</option>
              <option value="manual">Hand-picked</option>
            </Select>
          </Field>
          {d.source === "decade" && (
            <Field label="Decade">
              <Select value={String(d.decade ?? "")} onChange={(e) => set("decade", e.target.value)}>
                {availableDecades.map((dec) => (
                  <option key={dec} value={dec}>
                    {dec}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Field label={`Photographs (${(d.photoIds as number[] | undefined)?.length ?? 0})`}>
            <Button variant="outline" size="sm" className="w-full" onClick={() => setPickerOpen(true)}>
              Choose photographs
            </Button>
          </Field>
          <Field label="Max photos">
            <Input
              type="number"
              value={String(d.limit ?? 12)}
              onChange={(e) => set("limit", Number(e.target.value))}
            />
          </Field>
        </>
      )}

      {section.kind === "timeline" && (
        <>
          <Field label="Events come from">
            <Select value={String(d.source ?? "decade")} onChange={(e) => set("source", e.target.value)}>
              <option value="decade">A decade</option>
              <option value="manual">Hand-picked</option>
            </Select>
          </Field>
          {d.source === "decade" && (
            <Field label="Decade">
              <Select value={String(d.decade ?? "1970s")} onChange={(e) => set("decade", e.target.value)}>
                {availableDecades.map((dec) => (
                  <option key={dec} value={dec}>
                    {dec}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Field label={`Events (${(d.eventIds as number[] | undefined)?.length ?? 0})`}>
            <Button variant="outline" size="sm" className="w-full" onClick={() => setPickerOpen(true)}>
              Choose events
            </Button>
          </Field>
          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
            <Label className="normal-case">Show descriptions</Label>
            <Checkbox
              checked={d.showDescriptions !== false}
              onCheckedChange={(v) => set("showDescriptions", v === true)}
            />
          </div>
        </>
      )}

      {section.kind === "decade-intro" && (
        <>
          <Field label="Decade">
            <Select value={String(d.decade ?? "1970s")} onChange={(e) => set("decade", e.target.value)}>
              {availableDecades.map((dec) => (
                <option key={dec} value={dec}>
                  {dec}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Headline">
            <Input value={String(d.headline ?? "")} onChange={(e) => set("headline", e.target.value)} />
          </Field>
          <Field label="Blurb">
            <Textarea
              className="min-h-24"
              value={String(d.blurb ?? "")}
              onChange={(e) => set("blurb", e.target.value)}
            />
          </Field>
        </>
      )}

      {section.kind === "story" && (
        <>
          <Field label="Memories come from">
            <Select value={String(d.source ?? "programme-assets")} onChange={(e) => set("source", e.target.value)}>
              <option value="programme-assets">Programme Assets</option>
              <option value="decade">A decade</option>
              <option value="manual">Hand-picked</option>
            </Select>
          </Field>
          {d.source === "decade" && (
            <Field label="Decade">
              <Select value={String(d.decade ?? "")} onChange={(e) => set("decade", e.target.value)}>
                {availableDecades.map((dec) => (
                  <option key={dec} value={dec}>
                    {dec}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Field label={`Memories (${(d.storyIds as number[] | undefined)?.length ?? 0})`}>
            <Button variant="outline" size="sm" className="w-full" onClick={() => setPickerOpen(true)}>
              Choose memories
            </Button>
          </Field>
          <Field label="Max per page">
            <Input
              type="number"
              value={String(d.limit ?? 3)}
              onChange={(e) => set("limit", Number(e.target.value))}
            />
          </Field>
        </>
      )}

      {section.kind === "people-list" && (
        <>
          <Field label="Heading">
            <Input value={String(d.heading ?? "")} onChange={(e) => set("heading", e.target.value)} />
          </Field>
          <Field label="People come from">
            <Select value={String(d.source ?? "role")} onChange={(e) => set("source", e.target.value)}>
              <option value="role">Everyone with a role</option>
              <option value="programme-assets">Programme Assets</option>
              <option value="manual">Hand-picked</option>
            </Select>
          </Field>
          {d.source === "role" && (
            <Field label="Role">
              <Select value={String(d.role ?? "Player")} onChange={(e) => set("role", e.target.value)}>
                {["Player", "Manager", "Coach", "Committee Member", "Volunteer", "Referee", "Sponsor"].map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            </Field>
          )}
          <Field label={`People (${(d.personIds as number[] | undefined)?.length ?? 0})`}>
            <Button variant="outline" size="sm" className="w-full" onClick={() => setPickerOpen(true)}>
              Choose people
            </Button>
          </Field>
          <Field label="Columns">
            <Select
              value={String(d.columns ?? 3)}
              onChange={(e) => set("columns", Number(e.target.value))}
            >
              <option value="1">1 column</option>
              <option value="2">2 columns</option>
              <option value="3">3 columns</option>
            </Select>
          </Field>
          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
            <Label className="normal-case">Show years</Label>
            <Checkbox
              checked={d.showYears !== false}
              onCheckedChange={(v) => set("showYears", v === true)}
            />
          </div>
        </>
      )}

      {section.kind === "advert-slot" && (
        <>
          <Field label="Advert size" hint="The placeholder preserves the selected A4 page fraction in the preview and PDF.">
            <Select value={String(d.size ?? "eighth")} onChange={(e) => set("size", e.target.value)}>
              {Object.entries(ADVERT_SLOT_SIZES).map(([value, option]) => (
                <option key={value} value={value}>{option.label} — £{option.price}</option>
              ))}
            </Select>
          </Field>
          <Field label="Advertiser (optional)">
            <Input value={String(d.advertiser ?? "")} onChange={(e) => set("advertiser", e.target.value)} placeholder="Business name or leave blank" />
          </Field>
        </>
      )}

      {(section.kind === "sponsor-grid" || section.kind === "sponsor-list") && (
        <>
          <Field label="Heading">
            <Input value={String(d.heading ?? "")} onChange={(e) => set("heading", e.target.value)} />
          </Field>
          <Field label="Sponsors come from">
            <Select value={String(d.source ?? "programme-assets")} onChange={(e) => set("source", e.target.value)}>
              <option value="programme-assets">Programme Assets</option>
              <option value="manual">Hand-picked</option>
            </Select>
          </Field>
          <Field label={`Sponsors (${(d.sponsorIds as number[] | undefined)?.length ?? 0})`}>
            <Button variant="outline" size="sm" className="w-full" onClick={() => setPickerOpen(true)}>
              Choose sponsors
            </Button>
          </Field>
        </>
      )}

      {section.kind === "stats" && (
        <div className="space-y-2">
          <Label>Statistics</Label>
          {(d.items as { value: string; label: string }[] | undefined)?.map((item, i) => (
            <div key={i} className="flex items-center gap-2">
              <Input
                className="w-20"
                value={item.value}
                onChange={(e) => {
                  const items = [...((d.items as { value: string; label: string }[]) ?? [])];
                  items[i] = { ...items[i], value: e.target.value };
                  set("items", items);
                }}
              />
              <Input
                value={item.label}
                onChange={(e) => {
                  const items = [...((d.items as { value: string; label: string }[]) ?? [])];
                  items[i] = { ...items[i], label: e.target.value };
                  set("items", items);
                }}
              />
              <button
                className="cursor-pointer rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                onClick={() => {
                  const items = ((d.items as { value: string; label: string }[]) ?? []).filter((_, j) => j !== i);
                  set("items", items);
                }}
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => {
              const items = [...((d.items as { value: string; label: string }[]) ?? []), { value: "", label: "" }];
              set("items", items);
            }}
          >
            <Plus className="size-3.5" /> Add statistic
          </Button>
        </div>
      )}

      {section.kind === "crest" && (
        <>
          <Field label="Size (mm)">
            <Input
              type="number"
              value={String(d.size ?? 40)}
              onChange={(e) => set("size", Number(e.target.value))}
            />
          </Field>
          <Field label="Variant">
            <Select value={String(d.variant ?? "ink")} onChange={(e) => set("variant", e.target.value)}>
              <option value="ink">Ink</option>
              <option value="gold">Gold</option>
            </Select>
          </Field>
          <Field label="Caption">
            <Input value={String(d.caption ?? "")} onChange={(e) => set("caption", e.target.value)} />
          </Field>
        </>
      )}

      {section.kind === "divider" && (
        <Field label="Style">
          <Select value={String(d.style ?? "ornament")} onChange={(e) => set("style", e.target.value)}>
            <option value="ornament">Ornament</option>
            <option value="rule">Simple rule</option>
            <option value="band">Colour band</option>
          </Select>
        </Field>
      )}

      {section.kind === "toc" && (
        <Field label="Heading">
          <Input value={String(d.heading ?? "Contents")} onChange={(e) => set("heading", e.target.value)} />
        </Field>
      )}

      {pickKind && idsField && pickerOpen && (
        <RecordPicker
          kind={pickKind}
          open={pickerOpen}
          onClose={() => setPickerOpen(false)}
          selected={(d[idsField] as number[]) ?? []}
          multi
          onPick={(ids) => set(idsField, ids)}
        />
      )}
    </div>
  );
}
