"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowLeft,
  Download,
  FileText,
  GripVertical,
  Layers,
  PanelRight,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AddPageDialog } from "./AddPageDialog";
import { AddSectionDialog } from "./AddSectionDialog";
import { GenerateDialog } from "./GenerateDialog";
import { PropertiesPanel } from "./PropertiesPanel";
import { SectionPreview } from "./SectionPreview";
import type { ProgrammePage, TocEntry } from "@/lib/programme/sections";
import { pageTypeMeta } from "@/lib/programme/sections";
import type { ResolvedPage, ResolvedSection } from "@/lib/programme/resolve";
import { cn } from "@/lib/utils";

interface Props {
  programme: {
    id: number;
    title: string;
    subtitle: string;
    year: number;
    edition: string;
  };
  pages: ProgrammePage[];
  /** Same pages with archive references resolved for on-screen preview. */
  previewPages: ResolvedPage[];
  decades: string[];
}

// ─── Sortable page row (sidebar) ────────────────────────────────────────────

function PageRow({
  page,
  index,
  active,
  onSelect,
}: {
  page: ProgrammePage;
  index: number;
  active: boolean;
  onSelect: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `page-${page.id}`,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "group flex items-center gap-1.5 rounded-lg border px-2 py-2 transition-colors",
        isDragging ? "z-10 border-primary/60 bg-card shadow-lg" : "border-transparent",
        active ? "border-primary/50 bg-primary/5" : "hover:border-border hover:bg-card",
      )}
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none text-muted-foreground/40 transition-colors hover:text-muted-foreground active:cursor-grabbing"
        title="Drag to reorder"
      >
        <GripVertical className="size-3.5" />
      </button>
      <button onClick={onSelect} className="min-w-0 flex-1 cursor-pointer text-left">
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              "flex size-5 shrink-0 items-center justify-center rounded text-[10px] font-bold tabular-nums",
              active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
            )}
          >
            {index + 1}
          </span>
          <span className="truncate text-xs font-medium">{page.title || pageTypeMeta(page.pageType).label}</span>
        </div>
        <span className="mt-0.5 ml-6 block truncate text-[10px] text-muted-foreground">
          {pageTypeMeta(page.pageType).label}
          {page.sections.length > 0 && ` · ${page.sections.length} blocks`}
          {page.subtitle ? ` · ${page.subtitle}` : ""}
        </span>
      </button>
    </div>
  );
}

// ─── Sortable section (canvas) ──────────────────────────────────────────────

function SectionBlock({
  section,
  selected,
  sortable,
  onSelect,
  tocItems,
}: {
  section: ResolvedSection;
  tocItems: TocEntry[];
  index?: number;
  selected: boolean;
  sortable: boolean;
  onSelect: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `section-${section.sectionId}`,
    disabled: !sortable,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
      className={cn(
        "group relative cursor-pointer scroll-mt-4 rounded-md p-2 transition-all",
        (section.data as Record<string, unknown>).fullBleed === true && "!absolute !inset-0 !z-0 !rounded-none !p-0",
        selected
          ? "bg-primary/[0.04] ring-2 ring-primary/60"
          : "ring-1 ring-transparent hover:ring-primary/25 hover:bg-secondary/40",
        isDragging && "z-10 opacity-80 shadow-lg",
      )}
    >
      {sortable && (
        <button
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="absolute top-1.5 -left-6 hidden cursor-grab touch-none rounded p-1 text-muted-foreground/40 hover:text-muted-foreground group-hover:block active:cursor-grabbing"
          title="Drag to reorder block"
        >
          <GripVertical className="size-3.5" />
        </button>
      )}
      <SectionPreview section={section} tocItems={tocItems} />
      {selected && (
        <span className="absolute -top-2 left-1 rounded bg-primary px-1.5 py-px text-[9px] font-semibold text-primary-foreground">
          Editing
        </span>
      )}
    </div>
  );
}

// ─── Main builder ───────────────────────────────────────────────────────────

export function ProgrammeBuilder({ programme, pages, previewPages, decades }: Props) {
  const router = useRouter();
  const [selectedPageId, setSelectedPageId] = useState<number | null>(pages[0]?.id ?? null);
  const [selectedSectionIndex, setSelectedSectionIndex] = useState<number | null>(null);
  const [dragKind, setDragKind] = useState<"pages" | "sections">("pages");
  const [exportingPdf, setExportingPdf] = useState(false);

  const pageSensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const sectionSensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const selectedPage = useMemo(
    () => pages.find((p) => p.id === selectedPageId) ?? null,
    [pages, selectedPageId],
  );
  const tocItems = useMemo<TocEntry[]>(
    () => pages.flatMap((page, index) =>
      ["cover", "back-cover", "contents"].includes(page.pageType)
        ? []
        : [{ title: page.title.trim() || pageTypeMeta(page.pageType).label, pageNumber: index + 1 }],
    ),
    [pages],
  );

  function selectPage(id: number) {
    setSelectedPageId(id);
    setSelectedSectionIndex(null);
    requestAnimationFrame(() => {
      document.getElementById(`programme-page-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // Page reordering
  async function onPageDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = pages.findIndex((p) => `page-${p.id}` === active.id);
    const newIndex = pages.findIndex((p) => `page-${p.id}` === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const reordered = arrayMove(pages, oldIndex, newIndex);
    setSelectedPageId(reordered[newIndex].id);
    await fetch(`/api/programmes/${programme.id}/reorder`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageIds: reordered.map((p) => p.id) }),
    });
    router.refresh();
  }

  // Section reordering inside the selected page
  async function onSectionDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id || !selectedPage) return;
    const order = selectedPage.sections.map((s) => `section-${s.sectionId}`);
    const oldIndex = order.indexOf(String(active.id));
    const newIndex = order.indexOf(String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    const reordered = arrayMove(selectedPage.sections, oldIndex, newIndex);
    setSelectedSectionIndex(newIndex);
    await fetch(`/api/pages/${selectedPage.id}/sections/reorder`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sectionIds: reordered.map((s) => s.sectionId) }),
    });
    router.refresh();
  }

  async function moveSection(pageId: number, index: number, dir: -1 | 1) {
    const page = pages.find((p) => p.id === pageId);
    if (!page) return;
    const target = index + dir;
    if (target < 0 || target >= page.sections.length) return;
    const reordered = arrayMove(page.sections, index, target);
    setSelectedSectionIndex(target);
    await fetch(`/api/pages/${pageId}/sections/reorder`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sectionIds: reordered.map((s) => s.sectionId) }),
    });
    router.refresh();
  }

  async function deleteSection(pageId: number, index: number) {
    const page = pages.find((p) => p.id === pageId);
    const section = page?.sections[index];
    if (!section) return;
    if (!window.confirm("Remove this block from the page?")) return;
    await fetch(`/api/sections/${section.sectionId}`, { method: "DELETE" });
    setSelectedSectionIndex(null);
    router.refresh();
  }

  async function deletePage(pageId: number) {
    const page = pages.find((p) => p.id === pageId);
    if (!page) return;
    if (!window.confirm(`Delete page “${page.title || pageTypeMeta(page.pageType).label}”?`)) return;
    await fetch(`/api/pages/${pageId}`, { method: "DELETE" });
    setSelectedPageId(null);
    setSelectedSectionIndex(null);
    toast.success("Page deleted");
    router.refresh();
  }

  async function exportPdf() {
    const pdfTab = window.open("about:blank", "_blank");
    setExportingPdf(true);
    try {
      const response = await fetch(`/api/programmes/${programme.id}/export?inline=1`);
      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.detail || payload?.error || `Server returned ${response.status}`);
      }
      const blob = await response.blob();
      if (!blob.type.includes("application/pdf")) throw new Error("The server did not return a PDF file.");
      const objectUrl = URL.createObjectURL(blob);
      if (pdfTab) {
        pdfTab.location.href = objectUrl;
      } else {
        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = `programme-${programme.year}.pdf`;
        link.click();
      }
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch (error) {
      pdfTab?.close();
      toast.error("PDF export failed", { description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setExportingPdf(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-card px-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/admin/programme">
            <ArrowLeft className="size-4" /> Programmes
          </Link>
        </Button>
        <div className="hidden min-w-0 flex-1 items-baseline gap-2 sm:flex">
          <span className="truncate font-display text-sm font-semibold">{programme.title}</span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {pages.length} pages · {programme.edition}
          </span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden text-xs text-muted-foreground md:inline">
            {dragKind === "pages" ? "Drag pages & blocks to arrange" : ""}
          </span>
          <GenerateDialog programmeId={programme.id} decades={decades} />
          <Button variant="outline" size="sm" onClick={() => void exportPdf()} disabled={exportingPdf}>
            <Download className="size-4" /> {exportingPdf ? "Preparing PDF…" : "Export PDF"}
          </Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Pages sidebar */}
        <aside className="flex w-60 shrink-0 flex-col border-r border-border bg-background">
          <div className="flex items-center gap-1.5 border-b border-border px-3 py-2.5">
            <Layers className="size-3.5 text-muted-foreground" />
            <span className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">Pages</span>
            <span className="ml-auto rounded-full bg-muted px-1.5 text-[10px] font-medium tabular-nums text-muted-foreground">
              {pages.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-2" onPointerDown={() => setDragKind("pages")}>
            <DndContext sensors={pageSensors} collisionDetection={closestCenter} onDragEnd={onPageDragEnd}>
              <SortableContext items={pages.map((p) => `page-${p.id}`)} strategy={verticalListSortingStrategy}>
                <div className="space-y-1">
                  {pages.map((page, i) => (
                    <PageRow
                      key={page.id}
                      page={page}
                      index={i}
                      active={page.id === selectedPageId}
                      onSelect={() => selectPage(page.id)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
            {pages.length === 0 && (
              <p className="px-2 py-6 text-center text-xs text-muted-foreground">
                No pages yet — generate them from the archive or add one.
              </p>
            )}
          </div>
          <div className="border-t border-border p-2">
            <AddPageDialog programmeId={programme.id} />
          </div>
        </aside>

        {/* Canvas */}
        <main className="min-w-0 flex-1 overflow-y-auto bg-[#ecebe6] px-8 py-8" onPointerDown={() => setDragKind("sections")}>
          <div className="mx-auto flex max-w-[640px] flex-col gap-6">
            {pages.length === 0 && (
              <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
                <FileText className="mx-auto size-8 text-muted-foreground/60" />
                <p className="mt-3 text-sm text-muted-foreground">
                  This programme has no pages. Hit <strong>Generate</strong> to build them from the archive.
                </p>
              </div>
            )}

            {pages.map((page, pageIndex) => {
              const isActive = page.id === selectedPageId;
              const isCover = page.pageType === "cover" || page.pageType === "back-cover";
              const preview = previewPages.find((p) => p.id === page.id);
              const hasFullBleed = preview?.sections.some((section) => section.kind === "photo" && (section.data as Record<string, unknown>).fullBleed === true) ?? false;
              return (
                <div key={page.id} id={`programme-page-${page.id}`} className="relative scroll-mt-4">
                  <div className="mb-1.5 flex items-center justify-between px-1">
                    <button
                      onClick={() => selectPage(page.id)}
                      className="cursor-pointer text-[11px] font-semibold text-muted-foreground hover:text-foreground"
                    >
                      Page {pageIndex + 1} · {pageTypeMeta(page.pageType).label}
                      {page.subtitle ? ` · ${page.subtitle}` : ""}
                    </button>
                    {page.generatedFrom && (
                      <Badge variant="gold" className="text-[9px]">
                        Auto-generated
                      </Badge>
                    )}
                  </div>

                  <div
                    onClick={() => selectPage(page.id)}
                    className={cn(
                      "paper relative aspect-[210/297] w-full cursor-pointer overflow-hidden rounded-sm transition-all",
                      !hasFullBleed && "p-8",
                      hasFullBleed && "p-0",
                      isCover && "bg-[#0f2438]",
                      isActive ? "ring-2 ring-primary ring-offset-2 ring-offset-[#ecebe6]" : "hover:ring-1 hover:ring-border",
                    )}
                  >
                    {/* page header */}
                    {!isCover && (
                      <div className="mb-4 flex items-center justify-between border-b border-[#e6e1d5] pb-2 text-[9px] tracking-widest text-[#8a8578] uppercase">
                        <span>{programme.title}</span>
                        <span>{programme.edition}</span>
                      </div>
                    )}

                    {isCover && !hasFullBleed && (
                      <div className="mb-6 text-center">
                        <p className="text-[10px] tracking-[0.35em] text-[#b8860b] uppercase">
                          {programme.edition} · {programme.year}
                        </p>
                        <h2 className="mt-3 font-display text-3xl leading-tight font-semibold text-white">
                          {programme.title}
                        </h2>
                        {programme.subtitle && (
                          <p className="mt-2 text-xs text-white/60">{programme.subtitle}</p>
                        )}
                        <div className="mx-auto mt-4 h-0.5 w-28 bg-[#b8860b]" />
                      </div>
                    )}

                    <DndContext
                      sensors={sectionSensors}
                      collisionDetection={closestCenter}
                      onDragStart={() => setDragKind("sections")}
                      onDragEnd={onSectionDragEnd}
                    >
                      <SortableContext
                        items={page.sections.map((s) => `section-${s.sectionId}`)}
                        strategy={verticalListSortingStrategy}
                      >
                        <div className={cn("space-y-3", isActive && "pl-5")}>
                          {page.sections.length === 0 && (
                            <p className="py-6 text-center text-xs text-[#a09a8c]">
                              Empty page — add a content block below.
                            </p>
                          )}
                          {page.sections.map((section, si) => (
                            <SectionBlock
                              key={section.sectionId}
                              section={preview?.sections[si] ?? { ...section, photos: [], events: [], stories: [], people: [], sponsors: [] }}
                              tocItems={tocItems}
                              sortable={isActive}
                              selected={isActive && selectedSectionIndex === si}
                              onSelect={() => {
                                setSelectedPageId(page.id);
                                setSelectedSectionIndex(si);
                              }}
                            />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>

                    {page.showPageNumber && !isCover && (
                      <div className="absolute right-8 bottom-4 left-8 flex items-center justify-between text-[9px] text-[#8a8578]">
                        <span className="tracking-widest uppercase">New Malden Little League · Est. 1978</span>
                        <span className="tabular-nums">{pageIndex + 1}</span>
                      </div>
                    )}
                  </div>
                  {isActive && <div className="mt-3"> <AddSectionDialog pageId={page.id} /></div>}
                </div>
              );
            })}
          </div>
        </main>

        {/* Properties */}
        <aside className="hidden w-80 shrink-0 overflow-y-auto border-l border-border bg-card p-4 xl:block">
          <PropertiesPanel
            key={`${selectedPage?.id ?? "none"}-${selectedSectionIndex ?? "none"}`}
            programme={programme}
            page={selectedPage}
            previewPage={selectedPage ? previewPages.find((p) => p.id === selectedPage.id) ?? null : null}
            sectionIndex={selectedSectionIndex}
            availableDecades={decades}
            onSectionMove={moveSection}
            onSectionDelete={deleteSection}
            onPageDelete={deletePage}
          />
        </aside>
      </div>

      {/* Mobile/tablet panel toggle hint */}
      <div className="flex items-center justify-center gap-1.5 border-t border-border bg-card py-1.5 text-[11px] text-muted-foreground xl:hidden">
        <PanelRight className="size-3.5" /> Properties open on wider screens
      </div>
    </div>
  );
}
