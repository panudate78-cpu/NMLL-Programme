'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { AlignLeft, Archive, CalendarRange, Image as ImageIcon, ListOrdered, Quote, Trophy, User, Users } from 'lucide-react';
import BlockRenderer from '@/components/BlockRenderer';
import { CrestMark } from '@/components/ClubCrest';
import ExportModal from '@/components/ExportModal';
import LibraryPanel from '@/components/LibraryPanel';
import PageRenderer, { A4_H, A4_W } from '@/components/PageRenderer';
import PageSidebar from '@/components/PageSidebar';
import PropertiesPanel from '@/components/PropertiesPanel';
import TimelineBuilder from '@/components/TimelineBuilder';
import TopBar from '@/components/TopBar';
import { layoutById } from '@/lib/layouts';
import { useActivePage, useActiveProgramme, useStore } from '@/lib/store';
import { createBlock, type BlockType, type DragPayload } from '@/lib/types';

const BLOCK_ICONS: Record<BlockType, React.ReactNode> = {
  text: <AlignLeft size={16} />,
  image: <ImageIcon size={16} />,
  archive: <Archive size={16} />,
  quote: <Quote size={16} />,
  timeline: <ListOrdered size={16} />,
  profile: <User size={16} />,
  team: <Users size={16} />,
  sponsor: <Trophy size={16} />,
  crest: <CrestMark size={17} />,
};

function parseDragId(id: string): DragPayload | null {
  const [kind, ...rest] = id.split(':');
  if (kind === 'lib-photo') return { kind: 'lib-photo', id: rest.join(':') };
  if (kind === 'lib-story') return { kind: 'lib-story', id: rest.join(':') };
  if (kind === 'lib-timeline') return { kind: 'lib-timeline', id: rest.join(':') };
  if (kind === 'lib-block') return { kind: 'lib-block', blockType: rest.join(':') as BlockType };
  if (kind === 'block') return { kind: 'block', id: rest.join(':') };
  if (kind === 'page-thumb') return { kind: 'page-thumb', id: rest.join(':') };
  return null;
}

function parseSlotId(id: string): { pageId: string; slotId: string } | null {
  if (!id.startsWith('slot:')) return null;
  const parts = id.split(':');
  return { pageId: parts[1], slotId: parts.slice(2).join(':') };
}

export default function EditorPage() {
  const hydrated = useStore((s) => s.hydrated);

  useEffect(() => {
    useStore.setState({ hydrated: true });
  }, []);
  const programme = useActiveProgramme();
  const page = useActivePage();
  const zoom = useStore((s) => s.zoom);
  const selectedBlockId = useStore((s) => s.selectedBlockId);

  const selectBlock = useStore((s) => s.selectBlock);
  const addBlockToSlot = useStore((s) => s.addBlockToSlot);
  const moveBlock = useStore((s) => s.moveBlock);
  const movePage = useStore((s) => s.movePage);
  const deleteBlock = useStore((s) => s.deleteBlock);
  const duplicateBlock = useStore((s) => s.duplicateBlock);
  const library = useStore((s) => s.library);

  const [timelineOpen, setTimelineOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [activeDrag, setActiveDrag] = useState<DragPayload | null>(null);
  const [overSlotId, setOverSlotId] = useState<string | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const pageIndex = useMemo(
    () => (programme && page ? programme.pages.findIndex((p) => p.id === page.id) : 0),
    [programme, page],
  );

  const onDragStart = (e: DragStartEvent) => {
    setActiveDrag(parseDragId(String(e.active.id)));
    setOverSlotId(null);
  };

  const onDragOver = (e: DragOverEvent) => {
    setOverSlotId(e.over ? String(e.over.id) : null);
  };

  const onDragEnd = (e: DragEndEvent) => {
    const payload = parseDragId(String(e.active.id));
    const overId = e.over ? String(e.over.id) : null;
    setActiveDrag(null);
    setOverSlotId(null);
    if (!payload || !overId) return;

    // page thumbnail reorder
    if (payload.kind === 'page-thumb' && overId.startsWith('page-thumb:')) {
      movePage(payload.id!, overId.replace('page-thumb:', ''));
      return;
    }

    // drop onto a slot
    const slot = parseSlotId(overId);
    if (!slot) return;
    const { pageId, slotId } = slot;

    switch (payload.kind) {
      case 'lib-photo': {
        const photo = library.photos.find((p) => p.id === payload.id);
        if (photo) addBlockToSlot(pageId, slotId, createBlock('image', slotId, { src: photo.src, caption: photo.name }));
        break;
      }
      case 'lib-story': {
        const story = library.stories.find((s) => s.id === payload.id);
        if (story) addBlockToSlot(pageId, slotId, createBlock('text', slotId, { heading: story.title, body: story.body }));
        break;
      }
      case 'lib-timeline': {
        const entry = library.timeline.find((t) => t.id === payload.id);
        if (entry) addBlockToSlot(pageId, slotId, createBlock('archive', slotId, { year: entry.year, title: entry.title, description: entry.description, image: entry.image }));
        break;
      }
      case 'lib-block': {
        if (payload.blockType) addBlockToSlot(pageId, slotId, createBlock(payload.blockType, slotId));
        break;
      }
      case 'block': {
        if (payload.id) moveBlock(payload.id, pageId, slotId);
        break;
      }
      default:
        break;
    }
  };

  const onDragCancel = () => {
    setActiveDrag(null);
    setOverSlotId(null);
  };

  // drag overlay preview
  const overlayContent = (() => {
    if (!activeDrag) return null;
    if (activeDrag.kind === 'lib-photo') {
      const photo = library.photos.find((p) => p.id === activeDrag.id);
      if (!photo) return null;
      return <img src={photo.src} alt="" className="h-24 w-32 rounded-lg object-cover shadow-2xl ring-2 ring-amber-500" />;
    }
    if (activeDrag.kind === 'lib-story') {
      const story = library.stories.find((s) => s.id === activeDrag.id);
      return (
        <div className="w-56 rounded-lg bg-neutral-800 p-3 shadow-2xl ring-2 ring-amber-500">
          <div className="text-[12px] font-bold text-neutral-100">{story?.title}</div>
          <div className="mt-1 line-clamp-3 text-[11px] text-neutral-400">{story?.body}</div>
        </div>
      );
    }
    if (activeDrag.kind === 'lib-timeline') {
      const entry = library.timeline.find((t) => t.id === activeDrag.id);
      return (
        <div className="w-56 rounded-lg bg-neutral-800 p-3 shadow-2xl ring-2 ring-amber-500">
          <span className="font-display text-[15px] font-bold text-amber-400">{entry?.year}</span>
          <div className="text-[12px] font-semibold text-neutral-100">{entry?.title}</div>
        </div>
      );
    }
    if (activeDrag.kind === 'lib-block' && activeDrag.blockType) {
      return (
        <div className="flex items-center gap-2 rounded-lg bg-neutral-800 px-3 py-2.5 shadow-2xl ring-2 ring-amber-500">
          <span className="text-amber-400">{BLOCK_ICONS[activeDrag.blockType]}</span>
          <span className="text-[12px] font-bold capitalize text-neutral-100">{activeDrag.blockType} block</span>
        </div>
      );
    }
    if (activeDrag.kind === 'block' && activeDrag.id && programme) {
      for (const p of programme.pages) {
        const block = p.blocks.find((b) => b.id === activeDrag.id);
        if (block) {
          return (
            <div className="flex items-center gap-2 rounded-lg bg-neutral-800 px-3 py-2.5 shadow-2xl ring-2 ring-amber-500">
              <span className="text-amber-400">{BLOCK_ICONS[block.type]}</span>
              <span className="text-[12px] font-bold capitalize text-neutral-100">{block.type} block</span>
            </div>
          );
        }
      }
    }
    if (activeDrag.kind === 'page-thumb') {
      return (
        <div className="flex items-center gap-2 rounded-lg bg-neutral-800 px-3 py-2.5 shadow-2xl ring-2 ring-amber-500">
          <CalendarRange size={15} className="text-amber-400" />
          <span className="text-[12px] font-bold text-neutral-100">Move page</span>
        </div>
      );
    }
    return null;
  })();

  if (!hydrated || !programme || !page) {
    return (
      <div className="flex h-screen items-center justify-center bg-neutral-950 text-neutral-400">
        <div className="text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-neutral-700 border-t-amber-500" />
          <p className="text-[13px] font-medium">Opening your programme…</p>
        </div>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd} onDragCancel={onDragCancel}>
      <div className="flex h-screen flex-col bg-neutral-950 text-neutral-100">
        <TopBar onOpenTimeline={() => setTimelineOpen(true)} onOpenExport={() => setExportOpen(true)} />

        <div className="flex min-h-0 flex-1">
          <PageSidebar />
          <LibraryPanel onOpenTimeline={() => setTimelineOpen(true)} />

          {/* canvas */}
          <main className="relative flex min-w-0 flex-1 flex-col">
            <div
              className="flex flex-1 items-center justify-center overflow-auto p-8"
              style={{ backgroundImage: 'radial-gradient(circle, #2a2a2e 1px, transparent 1px)', backgroundSize: '22px 22px' }}
            >
              <div style={{ width: A4_W * zoom, height: A4_H * zoom }} className="relative shrink-0">
                <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${zoom})` }}>
                  <PageRenderer
                    page={page}
                    pageIndex={pageIndex}
                    totalPages={programme.pages.length}
                    clubName={programme.clubName}
                    interactive
                    selectedBlockId={selectedBlockId}
                    overSlotId={overSlotId}
                    onSelectBlock={selectBlock}
                    onDeleteBlock={deleteBlock}
                    onDuplicateBlock={duplicateBlock}
                  />
                </div>
              </div>
            </div>

            {/* status bar */}
            <div className="no-print flex h-9 shrink-0 items-center gap-4 border-t border-neutral-800 bg-neutral-900 px-4 text-[11px] text-neutral-400">
              <span className="font-semibold text-neutral-200">
                Page {pageIndex + 1} of {programme.pages.length}
              </span>
              <span>{layoutById(page.layoutId).name} layout</span>
              <span className="hidden md:inline">{page.blocks.length} block{page.blocks.length === 1 ? '' : 's'} on this page</span>
              <div className="flex-1" />
              <span className="hidden lg:inline">Drag blocks between slots · content auto-fits the grid · red outline = overflow</span>
            </div>
          </main>

          <PropertiesPanel />
        </div>

        <DragOverlay dropAnimation={null}>{overlayContent}</DragOverlay>
      </div>

      <TimelineBuilder open={timelineOpen} onClose={() => setTimelineOpen(false)} />
      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} />

      {/* print area — visible only when printing */}
      <div id="print-area">
        {programme.pages.map((p, i) => (
          <div key={p.id} className="print-page">
            <PageRenderer page={p} pageIndex={i} totalPages={programme.pages.length} clubName={programme.clubName} />
          </div>
        ))}
      </div>
    </DndContext>
  );
}
