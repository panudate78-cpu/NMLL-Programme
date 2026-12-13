'use client';

import { useEffect, useRef, useState } from 'react';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { AlertTriangle, Copy, GripVertical, ImageIcon, Trash2 } from 'lucide-react';
import { layoutById } from '@/lib/layouts';
import type { Block, Page } from '@/lib/types';
import BlockRenderer from './BlockRenderer';

export const A4_W = 794;
export const A4_H = 1123;
const MARGIN = 48; // ~12.7mm print margin

/** Should text invert on this page background? */
function isDarkBg(hex: string): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  // relative luminance
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.55;
}

interface PageRendererProps {
  page: Page;
  pageIndex: number;
  totalPages: number;
  clubName: string;
  interactive?: boolean;
  selectedBlockId?: string | null;
  overSlotId?: string | null;
  onSelectBlock?: (blockId: string | null) => void;
  onDeleteBlock?: (blockId: string) => void;
  onDuplicateBlock?: (blockId: string) => void;
  className?: string;
  style?: React.CSSProperties;
}

// ─── Single slot ─────────────────────────────────────────────────────────────

function Slot({
  page,
  slotId,
  label,
  overlay,
  interactive,
  selectedBlockId,
  overSlotId,
  onSelectBlock,
  onDeleteBlock,
  onDuplicateBlock,
}: {
  page: Page;
  slotId: string;
  label: string;
  overlay?: boolean;
  interactive: boolean;
  selectedBlockId?: string | null;
  overSlotId?: string | null;
  onSelectBlock?: (blockId: string | null) => void;
  onDeleteBlock?: (blockId: string) => void;
  onDuplicateBlock?: (blockId: string) => void;
}) {
  const block = page.blocks.find((b) => b.slotId === slotId);
  const droppableId = `slot:${page.id}:${slotId}`;
  const { setNodeRef, isOver } = useDroppable({ id: droppableId, disabled: !interactive });
  const contentRef = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);

  // overflow detection — content taller than the slot
  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const check = () => setOverflow(el.scrollHeight > el.clientHeight + 4 || el.scrollWidth > el.clientWidth + 4);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [block]);

  const isSelected = !!block && selectedBlockId === block.id;
  const isDropTarget = interactive && (isOver || overSlotId === droppableId);

  return (
    <div
      ref={setNodeRef}
      data-slot={slotId}
      className="relative h-full min-h-0 w-full min-w-0"
      style={overlay ? undefined : { gridArea: slotId }}
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        onSelectBlock?.(block ? block.id : null);
      }}
    >
      {block ? (
        <div className="group relative h-full w-full">
          <div
            ref={contentRef}
            className={`h-full w-full overflow-hidden ${isSelected ? 'outline outline-[2.5px] outline-offset-[-2.5px] outline-amber-500' : ''} ${
              overflow ? 'outline outline-[2px] outline-offset-[-2px] outline-dashed outline-red-400' : ''
            }`}
          >
            <BlockRenderer block={block} onDark={overlay || isDarkBg(page.background)} />
          </div>

          {/* hover / selection toolbar */}
          {interactive && (
            <div
              className={`absolute left-1/2 top-1 z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-md bg-neutral-900 p-0.5 shadow-lg transition-opacity ${
                isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}
            >
              <DragHandle blockId={block.id} />
              <button
                className="rounded p-1 text-neutral-300 hover:bg-neutral-700 hover:text-white"
                title="Duplicate block"
                onClick={(e) => { e.stopPropagation(); onDuplicateBlock?.(block.id); }}
              >
                <Copy size={13} />
              </button>
              <button
                className="rounded p-1 text-neutral-300 hover:bg-red-600 hover:text-white"
                title="Delete block"
                onClick={(e) => { e.stopPropagation(); onDeleteBlock?.(block.id); }}
              >
                <Trash2 size={13} />
              </button>
            </div>
          )}

          {/* overflow warning */}
          {overflow && interactive && (
            <div className="absolute right-1.5 top-1.5 z-20 flex items-center gap-1 rounded bg-red-600 px-1.5 py-0.5 text-[9px] font-bold text-white shadow" title="Content exceeds the available space — shorten the text or choose a larger layout">
              <AlertTriangle size={10} /> OVERFLOW
            </div>
          )}
        </div>
      ) : (
        <div
          className={`flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-sm border-2 border-dashed transition-colors ${
            isDropTarget
              ? 'border-amber-500 bg-amber-50'
              : isDarkBg(page.background)
                ? 'border-white/25 bg-white/5'
                : 'border-neutral-300 bg-neutral-50/60'
          }`}
        >
          <ImageIcon size={20} className={isDropTarget ? 'text-amber-600' : isDarkBg(page.background) ? 'text-white/45' : 'text-neutral-400'} />
          <span
            className={`px-2 text-center text-[10px] font-semibold ${
              isDropTarget ? 'text-amber-700' : isDarkBg(page.background) ? 'text-white/60' : 'text-neutral-400'
            }`}
          >
            {isDropTarget ? 'Release to place here' : label}
          </span>
        </div>
      )}
    </div>
  );
}

function DragHandle({ blockId }: { blockId: string }) {
  const { attributes, listeners, setNodeRef } = useDraggable({ id: `block:${blockId}` });
  return (
    <button
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className="cursor-grab touch-none rounded p-1 text-neutral-300 hover:bg-neutral-700 hover:text-white active:cursor-grabbing"
      title="Drag to move block"
      onClick={(e) => e.stopPropagation()}
    >
      <GripVertical size={13} />
    </button>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function PageRenderer({
  page,
  pageIndex,
  totalPages,
  clubName,
  interactive = false,
  selectedBlockId,
  overSlotId,
  onSelectBlock,
  onDeleteBlock,
  onDuplicateBlock,
  className,
  style,
}: PageRendererProps) {
  const layout = layoutById(page.layoutId);
  const isBleed = layout.bleed || page.pageType === 'cover' || page.pageType === 'back';
  const showFooter = page.pageType === 'normal';

  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-white shadow-[0_2px_24px_rgba(0,0,0,0.35)] ${className ?? ''}`}
      style={{ width: A4_W, height: A4_H, background: page.background, ...style }}
      onClick={() => interactive && onSelectBlock?.(null)}
    >
      {/* content grid */}
      <div
        className="absolute"
        style={{
          inset: isBleed ? 0 : MARGIN,
          bottom: showFooter && !isBleed ? MARGIN + 26 : isBleed ? 0 : MARGIN,
          display: 'grid',
          gridTemplateAreas: layout.gridTemplateAreas,
          gridTemplateColumns: layout.gridTemplateColumns,
          gridTemplateRows: layout.gridTemplateRows,
          gap: layout.gap,
        }}
      >
        {layout.slots
          .filter((s) => !s.overlay)
          .map((slot) => (
            <Slot
              key={slot.id}
              page={page}
              slotId={slot.id}
              label={slot.label}
              interactive={interactive}
              selectedBlockId={selectedBlockId}
              overSlotId={overSlotId}
              onSelectBlock={onSelectBlock}
              onDeleteBlock={onDeleteBlock}
              onDuplicateBlock={onDuplicateBlock}
            />
          ))}
      </div>

      {/* overlay slots (cover crest + title) — stacked, never overlapping */}
      {layout.slots.some((s) => s.overlay) && (
        <div
          className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-stretch gap-4 px-12 pb-12 pt-14"
          style={{ minHeight: '46%', background: 'linear-gradient(to top, rgba(0,0,0,0.7) 34%, rgba(0,0,0,0) 100%)' }}
        >
          {layout.slots
            .filter((s) => s.overlay)
            .map((slot) => (
              <div key={slot.id} className={slot.id === 'crest' ? 'h-[128px] shrink-0' : 'min-h-0 flex-1'}>
                <Slot
                  page={page}
                  slotId={slot.id}
                  label={slot.label}
                  overlay
                  interactive={interactive}
                  selectedBlockId={selectedBlockId}
                  overSlotId={overSlotId}
                  onSelectBlock={onSelectBlock}
                  onDeleteBlock={onDeleteBlock}
                  onDuplicateBlock={onDuplicateBlock}
                />
              </div>
            ))}
        </div>
      )}

      {/* footer */}
      {showFooter && (
        <div
          className="absolute inset-x-0 bottom-0 flex items-center justify-between px-12 pb-4 text-[9px] font-medium uppercase tracking-[0.18em]"
          style={{ color: isDarkBg(page.background) ? 'rgba(255,255,255,0.62)' : '#a1a1aa' }}
        >
          <span>{clubName}</span>
          <span>
            Page {pageIndex + 1} of {totalPages}
          </span>
        </div>
      )}

      {/* cover / back badge */}
      {page.pageType !== 'normal' && (
        <div className="absolute right-3 top-3 z-20 rounded bg-black/50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.2em] text-white">
          {page.pageType === 'cover' ? 'Cover' : 'Back cover'}
        </div>
      )}
    </div>
  );
}
