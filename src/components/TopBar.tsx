'use client';

import { useState } from 'react';
import {
  Check,
  ChevronDown,
  CloudUpload,
  Download,
  FilePlus2,
  Minus,
  Plus,
  Printer,
  Redo2,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import { CrestMark } from '@/components/ClubCrest';
import { useActiveProgramme, useStore } from '@/lib/store';

interface TopBarProps {
  onOpenTimeline: () => void;
  onOpenExport: () => void;
}

export default function TopBar({ onOpenTimeline, onOpenExport }: TopBarProps) {
  const programme = useActiveProgramme();
  const programmes = useStore((s) => s.programmes);
  const activeId = useStore((s) => s.activeId);
  const zoom = useStore((s) => s.zoom);
  const past = useStore((s) => s.past);
  const future = useStore((s) => s.future);
  const saveStatus = useStore((s) => s.saveStatus);
  const lastSaved = useStore((s) => s.lastSaved);
  const storageBytes = useStore((s) => s.storageBytes);

  const setProgrammeMeta = useStore((s) => s.setProgrammeMeta);
  const setZoom = useStore((s) => s.setZoom);
  const undo = useStore((s) => s.undo);
  const redo = useStore((s) => s.redo);
  const newProgramme = useStore((s) => s.newProgramme);
  const switchProgramme = useStore((s) => s.switchProgramme);
  const deleteProgramme = useStore((s) => s.deleteProgramme);
  const duplicateProgramme = useStore((s) => s.duplicateProgramme);
  const loadDemo = useStore((s) => s.loadDemo);

  const [menuOpen, setMenuOpen] = useState(false);

  const storageMb = (storageBytes / 1024 / 1024).toFixed(2);

  return (
    <header className="no-print flex h-14 shrink-0 items-center gap-3 border-b border-neutral-800 bg-neutral-900 px-3 text-neutral-100">
      {/* brand */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-amber-500 text-neutral-900">
          <CrestMark size={19} />
        </div>
        <div className="leading-tight">
          <div className="text-[13px] font-bold tracking-tight">Programme Designer</div>
          <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-neutral-400">Anniversary Editions</div>
        </div>
      </div>

      <div className="mx-1 h-8 w-px bg-neutral-700" />

      {/* project switcher */}
      <div className="relative">
        <button
          className="flex max-w-[260px] items-center gap-2 rounded-md px-2 py-1.5 hover:bg-neutral-800"
          onClick={() => setMenuOpen((v) => !v)}
        >
          <div className="min-w-0 text-left leading-tight">
            <div className="truncate text-[13px] font-semibold">{programme?.title}</div>
            <div className="truncate text-[11px] text-neutral-400">{programme?.clubName}</div>
          </div>
          <ChevronDown size={14} className="shrink-0 text-neutral-400" />
        </button>
        {menuOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
            <div className="absolute left-0 top-full z-50 mt-1 w-72 rounded-lg border border-neutral-700 bg-neutral-800 p-1.5 shadow-2xl">
              <div className="px-2 pb-1 pt-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500">Your programmes</div>
              {Object.values(programmes).map((p) => (
                <div
                  key={p.id}
                  className={`group flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] ${p.id === activeId ? 'bg-neutral-700 text-white' : 'text-neutral-300 hover:bg-neutral-700/60'}`}
                >
                  <button className="min-w-0 flex-1 truncate text-left" onClick={() => { switchProgramme(p.id); setMenuOpen(false); }}>
                    {p.title}
                    <span className="block truncate text-[11px] text-neutral-400">{p.clubName} · {p.pages.length} pages</span>
                  </button>
                  {p.id === activeId && <Check size={14} className="shrink-0 text-amber-400" />}
                  <button
                    className="rounded p-1 text-neutral-400 opacity-0 hover:bg-neutral-600 hover:text-white group-hover:opacity-100"
                    title="Duplicate programme"
                    onClick={() => { duplicateProgramme(p.id); setMenuOpen(false); }}
                  >
                    <FilePlus2 size={13} />
                  </button>
                  {Object.keys(programmes).length > 1 && (
                    <button
                      className="rounded p-1 text-neutral-400 opacity-0 hover:bg-red-600 hover:text-white group-hover:opacity-100"
                      title="Delete programme"
                      onClick={() => deleteProgramme(p.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              ))}
              <div className="my-1.5 h-px bg-neutral-700" />
              <button className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[13px] text-neutral-200 hover:bg-neutral-700" onClick={() => { newProgramme(); setMenuOpen(false); }}>
                <FilePlus2 size={14} className="text-amber-400" /> New blank programme
              </button>
              <button className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[13px] text-neutral-200 hover:bg-neutral-700" onClick={() => { loadDemo(); setMenuOpen(false); }}>
                <Sparkles size={14} className="text-amber-400" /> Load demo programme
              </button>
            </div>
          </>
        )}
      </div>

      {/* editable title */}
      <input
        value={programme?.title ?? ''}
        onChange={(e) => setProgrammeMeta({ title: e.target.value })}
        className="hidden w-44 rounded-md border border-neutral-700 bg-neutral-800 px-2.5 py-1.5 text-[13px] text-neutral-100 outline-none focus:border-amber-500 xl:block"
        placeholder="Programme title"
      />

      <div className="flex-1" />

      {/* undo / redo */}
      <div className="flex items-center gap-0.5">
        <button className="rounded-md p-2 text-neutral-300 hover:bg-neutral-800 disabled:opacity-30" disabled={past.length === 0} onClick={undo} title="Undo">
          <Undo2 size={16} />
        </button>
        <button className="rounded-md p-2 text-neutral-300 hover:bg-neutral-800 disabled:opacity-30" disabled={future.length === 0} onClick={redo} title="Redo">
          <Redo2 size={16} />
        </button>
      </div>

      <div className="mx-1 h-8 w-px bg-neutral-700" />

      {/* zoom */}
      <div className="flex items-center gap-0.5">
        <button className="rounded-md p-2 text-neutral-300 hover:bg-neutral-800" onClick={() => setZoom(zoom - 0.1)} title="Zoom out">
          <Minus size={15} />
        </button>
        <button className="w-14 rounded-md px-1 py-1.5 text-center text-[12px] font-semibold text-neutral-200 hover:bg-neutral-800" onClick={() => setZoom(0.72)} title="Reset zoom">
          {Math.round(zoom * 100)}%
        </button>
        <button className="rounded-md p-2 text-neutral-300 hover:bg-neutral-800" onClick={() => setZoom(zoom + 0.1)} title="Zoom in">
          <Plus size={15} />
        </button>
      </div>

      <div className="mx-1 h-8 w-px bg-neutral-700" />

      {/* save status */}
      <div className="hidden items-center gap-1.5 text-[11px] text-neutral-400 lg:flex" title={`Browser storage used: ${storageMb} MB`}>
        {saveStatus === 'saving' ? (
          <><CloudUpload size={14} className="animate-pulse text-amber-400" /> Saving…</>
        ) : saveStatus === 'error' ? (
          <span className="text-red-400">Storage full — remove some photos</span>
        ) : (
          <><Check size={14} className="text-emerald-400" /> Saved{lastSaved ? ` ${new Date(lastSaved).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}</>
        )}
      </div>

      <div className="mx-1 h-8 w-px bg-neutral-700" />

      {/* actions */}
      <button
        onClick={onOpenTimeline}
        className="flex items-center gap-1.5 rounded-md border border-neutral-700 px-3 py-2 text-[13px] font-semibold text-neutral-100 hover:bg-neutral-800"
      >
        <Sparkles size={15} className="text-amber-400" />
        <span className="hidden md:inline">Timeline Builder</span>
      </button>
      <button
        onClick={() => window.print()}
        className="flex items-center gap-1.5 rounded-md border border-neutral-700 px-3 py-2 text-[13px] font-semibold text-neutral-100 hover:bg-neutral-800"
        title="Print or save as PDF via browser"
      >
        <Printer size={15} />
        <span className="hidden md:inline">Print</span>
      </button>
      <button
        onClick={onOpenExport}
        className="flex items-center gap-1.5 rounded-md bg-amber-500 px-3.5 py-2 text-[13px] font-bold text-neutral-900 shadow hover:bg-amber-400"
      >
        <Download size={15} strokeWidth={2.5} />
        Export PDF
      </button>
    </header>
  );
}
