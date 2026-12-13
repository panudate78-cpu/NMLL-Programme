'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Copy, GripVertical, Plus, Trash2 } from 'lucide-react';
import { useActiveProgramme, useStore } from '@/lib/store';
import type { Page } from '@/lib/types';
import PageRenderer, { A4_H, A4_W } from './PageRenderer';

const THUMB_SCALE = 0.155;
const THUMB_W = A4_W * THUMB_SCALE;
const THUMB_H = A4_H * THUMB_SCALE;

function Thumb({ page, index, total, clubName }: { page: Page; index: number; total: number; clubName: string }) {
  const selectedPageId = useStore((s) => s.selectedPageId);
  const selectPage = useStore((s) => s.selectPage);
  const deletePage = useStore((s) => s.deletePage);
  const duplicatePage = useStore((s) => s.duplicatePage);
  const isSelected = selectedPageId === page.id;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: `page-thumb:${page.id}` });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 30 : undefined }}
      className={`group relative ${isDragging ? 'opacity-80' : ''}`}
    >
      <div
        className={`relative cursor-pointer rounded-md border-2 transition-colors ${isSelected ? 'border-amber-500' : 'border-transparent hover:border-neutral-600'}`}
        style={{ width: THUMB_W + 8, height: THUMB_H + 8 }}
        onClick={() => selectPage(page.id)}
      >
        <div className="absolute left-1/2 top-1/2 origin-center" style={{ transform: `translate(-50%, -50%) scale(${THUMB_SCALE})` }}>
          <PageRenderer page={page} pageIndex={index} totalPages={total} clubName={clubName} />
        </div>

        {/* drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="absolute -left-1 top-1/2 z-10 -translate-y-1/2 cursor-grab touch-none rounded bg-neutral-800 p-0.5 text-neutral-300 opacity-0 shadow hover:text-white group-hover:opacity-100"
          title="Drag to reorder"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical size={12} />
        </button>

        {/* hover actions */}
        <div className="absolute -right-1 top-1 z-10 flex flex-col gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            className="rounded bg-neutral-800 p-1 text-neutral-300 shadow hover:bg-neutral-700 hover:text-white"
            title="Duplicate page"
            onClick={(e) => { e.stopPropagation(); duplicatePage(page.id); }}
          >
            <Copy size={11} />
          </button>
          <button
            className="rounded bg-neutral-800 p-1 text-neutral-300 shadow hover:bg-red-600 hover:text-white"
            title="Delete page"
            onClick={(e) => { e.stopPropagation(); deletePage(page.id); }}
          >
            <Trash2 size={11} />
          </button>
        </div>
      </div>

      <div className="mt-1 flex items-center justify-center gap-1.5 text-[10px] font-semibold">
        <span className={isSelected ? 'text-amber-400' : 'text-neutral-400'}>Page {index + 1}</span>
        {page.pageType === 'cover' && <span className="rounded bg-amber-500/20 px-1 py-px text-[8px] font-bold uppercase tracking-wider text-amber-400">Cover</span>}
        {page.pageType === 'back' && <span className="rounded bg-sky-500/20 px-1 py-px text-[8px] font-bold uppercase tracking-wider text-sky-400">Back</span>}
      </div>
    </div>
  );
}

export default function PageSidebar() {
  const programme = useActiveProgramme();
  const addPage = useStore((s) => s.addPage);

  if (!programme) return null;

  return (
    <aside className="no-print flex w-[168px] shrink-0 flex-col border-r border-neutral-800 bg-neutral-950">
      <div className="flex items-center justify-between px-3 pb-2 pt-3">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">Pages</span>
        <span className="text-[10px] font-semibold text-neutral-500">{programme.pages.length}</span>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-3 pb-3">
        {programme.pages.map((page, i) => (
          <Thumb key={page.id} page={page} index={i} total={programme.pages.length} clubName={programme.clubName} />
        ))}
      </div>

      <div className="border-t border-neutral-800 p-3">
        <button
          onClick={() => addPage()}
          className="flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-neutral-600 py-2 text-[12px] font-semibold text-neutral-300 hover:border-amber-500 hover:text-amber-400"
        >
          <Plus size={14} /> Add page
        </button>
      </div>
    </aside>
  );
}
