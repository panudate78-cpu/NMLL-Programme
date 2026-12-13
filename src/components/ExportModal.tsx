'use client';

import { useState } from 'react';
import { CheckCircle2, Download, Loader2, X } from 'lucide-react';
import { exportProgrammeToPdf } from '@/lib/exportPdf';
import { useActiveProgramme } from '@/lib/store';

export default function ExportModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const programme = useActiveProgramme();
  const [bleed, setBleed] = useState(true);
  const [cropMarks, setCropMarks] = useState(false);
  const [quality, setQuality] = useState<'standard' | 'high'>('high');
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (!open || !programme) return null;

  const runExport = async () => {
    setError(null);
    setDone(false);
    setProgress({ done: 0, total: programme.pages.length });
    try {
      await exportProgrammeToPdf(programme, { bleed, cropMarks, quality }, (d, t) => setProgress({ done: d, total: t }));
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Export failed. Please try again.');
    } finally {
      setProgress(null);
    }
  };

  const pct = progress ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-xl border border-neutral-700 bg-neutral-900 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-amber-500 text-neutral-900"><Download size={18} /></div>
            <div>
              <h2 className="text-[15px] font-bold text-neutral-100">Export print-ready PDF</h2>
              <p className="text-[11px] text-neutral-400">{programme.pages.length} pages · A4 portrait</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-md p-2 text-neutral-400 hover:bg-neutral-800 hover:text-white"><X size={18} /></button>
        </div>

        <div className="space-y-4 px-5 py-4">
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-neutral-700 p-3 hover:border-neutral-600">
            <input type="checkbox" checked={bleed} onChange={(e) => setBleed(e.target.checked)} className="mt-0.5 h-4 w-4 accent-amber-500" />
            <span>
              <span className="block text-[13px] font-semibold text-neutral-100">3mm bleed area</span>
              <span className="block text-[11px] leading-relaxed text-neutral-400">Extends full-bleed photos to the trim edge — recommended for professional printing.</span>
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-neutral-700 p-3 hover:border-neutral-600">
            <input type="checkbox" checked={cropMarks} onChange={(e) => setCropMarks(e.target.checked)} className="mt-0.5 h-4 w-4 accent-amber-500" />
            <span>
              <span className="block text-[13px] font-semibold text-neutral-100">Crop marks</span>
              <span className="block text-[11px] leading-relaxed text-neutral-400">Registration marks at each corner (automatically includes bleed).</span>
            </span>
          </label>

          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-500">Resolution</span>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setQuality('standard')} className={`rounded-md border py-2 text-[12px] font-semibold ${quality === 'standard' ? 'border-amber-500 bg-amber-500/10 text-amber-400' : 'border-neutral-700 text-neutral-400'}`}>
                Standard · 200dpi
              </button>
              <button onClick={() => setQuality('high')} className={`rounded-md border py-2 text-[12px] font-semibold ${quality === 'high' ? 'border-amber-500 bg-amber-500/10 text-amber-400' : 'border-neutral-700 text-neutral-400'}`}>
                High · 300dpi
              </button>
            </div>
          </div>

          {progress && (
            <div>
              <div className="mb-1 flex justify-between text-[11px] font-semibold text-neutral-400">
                <span>Rendering page {progress.done} of {progress.total}…</span>
                <span>{pct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-neutral-800">
                <div className="h-full bg-amber-500 transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )}

          {error && <p className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-[12px] text-red-300">{error}</p>}
          {done && (
            <p className="flex items-center gap-2 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[12px] text-emerald-300">
              <CheckCircle2 size={15} /> PDF downloaded — ready to send to your printer.
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-neutral-800 px-5 py-4">
          <button onClick={onClose} className="rounded-md border border-neutral-700 px-4 py-2 text-[13px] font-semibold text-neutral-200 hover:bg-neutral-800">
            Cancel
          </button>
          <button
            onClick={runExport}
            disabled={!!progress}
            className="flex items-center gap-1.5 rounded-md bg-amber-500 px-4 py-2 text-[13px] font-bold text-neutral-900 hover:bg-amber-400 disabled:opacity-50"
          >
            {progress ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
            {progress ? 'Exporting…' : 'Export PDF'}
          </button>
        </div>
      </div>
    </div>
  );
}
