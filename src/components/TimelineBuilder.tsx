'use client';

import { useState } from 'react';
import { CalendarRange, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { useStore } from '@/lib/store';
import { uid, type TimelineEntry } from '@/lib/types';

const inputCls =
  'w-full rounded-md border border-neutral-700 bg-neutral-800 px-2.5 py-1.5 text-[12.5px] text-neutral-100 outline-none focus:border-amber-500';

function EntryEditor({ entry, onClose }: { entry: TimelineEntry; onClose: () => void }) {
  const updateTimelineEntry = useStore((s) => s.updateTimelineEntry);
  const removeTimelineEntry = useStore((s) => s.removeTimelineEntry);
  const photos = useStore((s) => s.library.photos);
  const [showPhotos, setShowPhotos] = useState(false);

  return (
    <div className="rounded-lg border border-amber-500/50 bg-neutral-800 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[12px] font-bold text-amber-400">Edit entry</span>
        <button onClick={onClose} className="rounded p-1 text-neutral-400 hover:bg-neutral-700 hover:text-white"><X size={14} /></button>
      </div>
      <div className="space-y-2">
        <div className="grid grid-cols-[90px_1fr] gap-2">
          <input className={inputCls} value={entry.year} placeholder="Year" onChange={(e) => updateTimelineEntry(entry.id, { year: e.target.value })} />
          <input className={inputCls} value={entry.title} placeholder="Title" onChange={(e) => updateTimelineEntry(entry.id, { title: e.target.value })} />
        </div>
        <textarea className={inputCls} rows={3} value={entry.description} placeholder="What happened?" onChange={(e) => updateTimelineEntry(entry.id, { description: e.target.value })} />
        <div className="flex items-center gap-2">
          <button onClick={() => setShowPhotos((v) => !v)} className="rounded border border-neutral-600 px-2 py-1 text-[11px] font-semibold text-neutral-300 hover:border-amber-500 hover:text-amber-400">
            {entry.image ? 'Change photo' : 'Add photo'}
          </button>
          {entry.image && (
            <>
              <img src={entry.image} alt="" className="h-8 w-12 rounded object-cover" />
              <button onClick={() => updateTimelineEntry(entry.id, { image: '' })} className="text-[11px] font-semibold text-red-400 hover:text-red-300">Remove</button>
            </>
          )}
          <div className="flex-1" />
          <button onClick={() => removeTimelineEntry(entry.id)} className="flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-red-400 hover:bg-red-600 hover:text-white">
            <Trash2 size={12} /> Delete
          </button>
        </div>
        {showPhotos && (
          <div className="grid max-h-36 grid-cols-5 gap-1.5 overflow-y-auto rounded border border-neutral-700 p-2">
            {photos.map((p) => (
              <button key={p.id} onClick={() => { updateTimelineEntry(entry.id, { image: p.src }); setShowPhotos(false); }} className="overflow-hidden rounded hover:ring-2 hover:ring-amber-500">
                <img src={p.src} alt={p.name} className="h-10 w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TimelineBuilder({ open, onClose }: { open: boolean; onClose: () => void }) {
  const timeline = useStore((s) => s.library.timeline);
  const addTimelineEntry = useStore((s) => s.addTimelineEntry);
  const generateTimelinePages = useStore((s) => s.generateTimelinePages);
  const [editingId, setEditingId] = useState<string | null>(null);

  if (!open) return null;

  const sorted = [...timeline].sort((a, b) => Number(a.year) - Number(b.year));
  const editing = timeline.find((t) => t.id === editingId);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl border border-neutral-700 bg-neutral-900 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-amber-500 text-neutral-900"><CalendarRange size={18} /></div>
            <div>
              <h2 className="text-[15px] font-bold text-neutral-100">Timeline Builder</h2>
              <p className="text-[11px] text-neutral-400">Build your club history — year by year</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-md p-2 text-neutral-400 hover:bg-neutral-800 hover:text-white"><X size={18} /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {editing && <div className="mb-4"><EntryEditor entry={editing} onClose={() => setEditingId(null)} /></div>}

          <div className="relative space-y-2 pl-6">
            <div className="absolute bottom-2 left-[9px] top-2 w-[2px] bg-neutral-700" />
            {sorted.map((entry) => (
              <button
                key={entry.id}
                onClick={() => setEditingId(entry.id)}
                className="relative flex w-full items-center gap-3 rounded-lg border border-neutral-700 bg-neutral-800/60 p-3 text-left hover:border-amber-500/60"
              >
                <span className="absolute -left-6 top-1/2 h-[14px] w-[14px] -translate-y-1/2 rounded-full border-[3px] border-neutral-900 bg-amber-500" />
                {entry.image && <img src={entry.image} alt="" className="h-11 w-16 shrink-0 rounded object-cover" />}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-[16px] font-bold text-amber-400">{entry.year}</span>
                    <span className="truncate text-[13px] font-semibold text-neutral-100">{entry.title}</span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[12px] leading-relaxed text-neutral-400">{entry.description}</p>
                </div>
              </button>
            ))}
            {sorted.length === 0 && (
              <p className="py-8 text-center text-[13px] text-neutral-500">No entries yet — add your first milestone below.</p>
            )}
          </div>

          <button
            onClick={() => {
              const entry: TimelineEntry = { id: uid(), year: String(new Date().getFullYear()), title: 'New milestone', description: '', image: '' };
              addTimelineEntry(entry);
              setEditingId(entry.id);
            }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-neutral-600 py-2.5 text-[13px] font-semibold text-neutral-300 hover:border-amber-500 hover:text-amber-400"
          >
            <Plus size={15} /> Add timeline entry
          </button>
        </div>

        <div className="flex items-center gap-2 border-t border-neutral-800 px-5 py-4">
          <p className="flex-1 text-[11px] leading-relaxed text-neutral-500">
            “Generate timeline pages” creates formatted timeline pages from all entries — four entries per page, in year order.
          </p>
          <button
            onClick={() => { generateTimelinePages(); onClose(); }}
            disabled={sorted.length === 0}
            className="flex items-center gap-1.5 rounded-md bg-amber-500 px-4 py-2.5 text-[13px] font-bold text-neutral-900 hover:bg-amber-400 disabled:opacity-40"
          >
            <Sparkles size={15} /> Generate timeline pages
          </button>
        </div>
      </div>
    </div>
  );
}
