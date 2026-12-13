'use client';

import { useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Copy,
  Image as ImageIcon,
  LayoutGrid,
  Trash2,
  Upload,
} from 'lucide-react';
import ClubCrest from '@/components/ClubCrest';
import { fileToDataUrl } from '@/lib/imageUtils';
import { LAYOUTS, layoutById } from '@/lib/layouts';
import { useActivePage, useSelectedBlock, useStore } from '@/lib/store';
import { ACCENTS, PAGE_BACKGROUNDS, uid, type Block, type PageType } from '@/lib/types';

// ─── Small form primitives ───────────────────────────────────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-500">{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  'w-full rounded-md border border-neutral-700 bg-neutral-800 px-2.5 py-1.5 text-[12.5px] text-neutral-100 outline-none focus:border-amber-500';

function Slider({ label, value, min, max, step = 1, onChange, suffix }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <Field label={`${label} · ${value}${suffix ?? ''}`}>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-amber-500" />
    </Field>
  );
}

// ─── Photo picker ────────────────────────────────────────────────────────────

function PhotoPicker({ value, onChange }: { value: string; onChange: (src: string) => void }) {
  const photos = useStore((s) => s.library.photos);
  const addPhotos = useStore((s) => s.addPhotos);
  const [open, setOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const src = await fileToDataUrl(file);
    addPhotos([{ id: uid(), src, name: file.name.replace(/\.[^.]+$/, '') }]);
    onChange(src);
    setOpen(false);
  };

  return (
    <div>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-center gap-2 rounded-md border border-neutral-700 bg-neutral-800 p-1.5 hover:border-amber-500/60">
        {value ? (
          <img src={value} alt="" className="h-9 w-12 rounded object-cover" />
        ) : (
          <span className="flex h-9 w-12 items-center justify-center rounded bg-neutral-700 text-neutral-400"><ImageIcon size={16} /></span>
        )}
        <span className="text-[12px] font-medium text-neutral-300">{value ? 'Change photo' : 'Choose photo'}</span>
      </button>
      {open && (
        <div className="mt-2 rounded-md border border-neutral-700 bg-neutral-800 p-2">
          <button onClick={() => fileRef.current?.click()} className="mb-2 flex w-full items-center justify-center gap-1.5 rounded border border-dashed border-neutral-600 py-1.5 text-[11px] font-semibold text-neutral-300 hover:border-amber-500 hover:text-amber-400">
            <Upload size={12} /> Upload new photo
          </button>
          <div className="grid max-h-44 grid-cols-4 gap-1.5 overflow-y-auto">
            {photos.map((p) => (
              <button key={p.id} onClick={() => { onChange(p.src); setOpen(false); }} className={`overflow-hidden rounded border-2 ${p.src === value ? 'border-amber-500' : 'border-transparent hover:border-neutral-500'}`}>
                <img src={p.src} alt={p.name} className="h-11 w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Block editors ───────────────────────────────────────────────────────────

function BlockEditor({ block }: { block: Block }) {
  const updateBlock = useStore((s) => s.updateBlock);
  const updateBlockAccent = useStore((s) => s.updateBlockAccent);
  const deleteBlock = useStore((s) => s.deleteBlock);
  const duplicateBlock = useStore((s) => s.duplicateBlock);
  const d = block.data as unknown as Record<string, unknown>;
  const set = (patch: Record<string, unknown>) => updateBlock(block.id, patch as never);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-[13px] font-bold capitalize text-neutral-100">{block.type} block</h3>
        <div className="flex gap-1">
          <button className="rounded p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white" title="Duplicate" onClick={() => duplicateBlock(block.id)}>
            <Copy size={14} />
          </button>
          <button className="rounded p-1.5 text-neutral-400 hover:bg-red-600 hover:text-white" title="Delete" onClick={() => deleteBlock(block.id)}>
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* accent colour */}
      <Field label="Accent colour">
        <div className="flex gap-1.5">
          {ACCENTS.map((a) => (
            <button
              key={a.hex}
              title={a.name}
              onClick={() => updateBlockAccent(block.id, a.hex)}
              className={`h-7 w-7 rounded-full border-2 ${block.accent === a.hex ? 'border-white scale-110' : 'border-transparent'}`}
              style={{ background: a.hex }}
            />
          ))}
        </div>
      </Field>

      {block.type === 'text' && (
        <>
          <Field label="Heading">
            <input className={inputCls} value={d.heading as string} onChange={(e) => set({ heading: e.target.value })} />
          </Field>
          <Field label="Subheading">
            <input className={inputCls} value={d.subheading as string} onChange={(e) => set({ subheading: e.target.value })} />
          </Field>
          <Field label="Body text (paste freely — paragraphs kept automatically)">
            <textarea className={inputCls} rows={8} value={d.body as string} onChange={(e) => set({ body: e.target.value })} />
          </Field>
          <Field label="Alignment">
            <div className="flex gap-1">
              {(['left', 'center', 'right'] as const).map((a) => (
                <button key={a} onClick={() => set({ align: a })} className={`flex flex-1 items-center justify-center gap-1 rounded border py-1.5 text-[11px] font-semibold ${d.align === a ? 'border-amber-500 bg-amber-500/10 text-amber-400' : 'border-neutral-700 text-neutral-400'}`}>
                  {a === 'left' ? <AlignLeft size={13} /> : a === 'center' ? <AlignCenter size={13} /> : <AlignRight size={13} />}
                  {a}
                </button>
              ))}
            </div>
          </Field>
          <Slider label="Heading size" value={d.headingSize as number} min={16} max={80} onChange={(v) => set({ headingSize: v })} suffix="px" />
          <Slider label="Body size" value={d.bodySize as number} min={9} max={22} onChange={(v) => set({ bodySize: v })} suffix="px" />
          <p className="text-[11px] leading-relaxed text-neutral-500">Tip: use <b>**bold**</b> and <i>*italic*</i> in the body text.</p>
        </>
      )}

      {block.type === 'image' && (
        <>
          <Field label="Photo">
            <PhotoPicker value={d.src as string} onChange={(src) => set({ src })} />
          </Field>
          <Field label="Fit mode">
            <div className="flex gap-1">
              {(['cover', 'contain', 'fill'] as const).map((f) => (
                <button key={f} onClick={() => set({ fit: f })} className={`flex-1 rounded border py-1.5 text-[11px] font-semibold capitalize ${d.fit === f ? 'border-amber-500 bg-amber-500/10 text-amber-400' : 'border-neutral-700 text-neutral-400'}`}>
                  {f === 'cover' ? 'Fill (crop)' : f === 'contain' ? 'Contain' : 'Stretch'}
                </button>
              ))}
            </div>
          </Field>
          {d.fit === 'cover' && (
            <>
              <Slider label="Crop zoom" value={d.zoom as number} min={1} max={3} step={0.05} onChange={(v) => set({ zoom: v })} />
              <Slider label="Crop position X" value={d.posX as number} min={0} max={100} onChange={(v) => set({ posX: v })} suffix="%" />
              <Slider label="Crop position Y" value={d.posY as number} min={0} max={100} onChange={(v) => set({ posY: v })} suffix="%" />
            </>
          )}
          <Field label="Caption">
            <input className={inputCls} value={d.caption as string} onChange={(e) => set({ caption: e.target.value })} placeholder="Optional caption…" />
          </Field>
        </>
      )}

      {block.type === 'archive' && (
        <>
          <Field label="Year"><input className={inputCls} value={d.year as string} onChange={(e) => set({ year: e.target.value })} /></Field>
          <Field label="Title"><input className={inputCls} value={d.title as string} onChange={(e) => set({ title: e.target.value })} /></Field>
          <Field label="Description"><textarea className={inputCls} rows={4} value={d.description as string} onChange={(e) => set({ description: e.target.value })} /></Field>
          <Field label="Photo"><PhotoPicker value={d.image as string} onChange={(src) => set({ image: src })} /></Field>
        </>
      )}

      {block.type === 'quote' && (
        <>
          <Field label="Quotation"><textarea className={inputCls} rows={4} value={d.text as string} onChange={(e) => set({ text: e.target.value })} /></Field>
          <Field label="Attribution"><input className={inputCls} value={d.attribution as string} onChange={(e) => set({ attribution: e.target.value })} /></Field>
        </>
      )}

      {block.type === 'timeline' && (
        <>
          <Field label="Timeline title"><input className={inputCls} value={d.title as string} onChange={(e) => set({ title: e.target.value })} /></Field>
          <p className="text-[11px] leading-relaxed text-neutral-500">
            Entries are managed in the Timeline Builder (top bar). This block shows {(d.entries as unknown[]).length} entries.
          </p>
        </>
      )}

      {block.type === 'profile' && (
        <>
          <Field label="Photo"><PhotoPicker value={d.photo as string} onChange={(src) => set({ photo: src })} /></Field>
          <Field label="Name"><input className={inputCls} value={d.name as string} onChange={(e) => set({ name: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Team"><input className={inputCls} value={d.team as string} onChange={(e) => set({ team: e.target.value })} /></Field>
            <Field label="Years involved"><input className={inputCls} value={d.years as string} onChange={(e) => set({ years: e.target.value })} /></Field>
            <Field label="Position"><input className={inputCls} value={d.position as string} onChange={(e) => set({ position: e.target.value })} /></Field>
            <Field label="Shirt number"><input className={inputCls} value={d.number as string} onChange={(e) => set({ number: e.target.value })} /></Field>
          </div>
          <Field label="Biography"><textarea className={inputCls} rows={5} value={d.bio as string} onChange={(e) => set({ bio: e.target.value })} /></Field>
        </>
      )}

      {block.type === 'team' && (
        <>
          <Field label="Team photo"><PhotoPicker value={d.photo as string} onChange={(src) => set({ photo: src })} /></Field>
          <Field label="Season"><input className={inputCls} value={d.season as string} onChange={(e) => set({ season: e.target.value })} /></Field>
          <Field label="Manager"><input className={inputCls} value={d.manager as string} onChange={(e) => set({ manager: e.target.value })} /></Field>
          <Field label="Players (one per line)">
            <textarea
              className={inputCls}
              rows={7}
              value={(d.players as string[]).join('\n')}
              onChange={(e) => set({ players: e.target.value.split('\n').filter((l) => l.trim()) })}
            />
          </Field>
        </>
      )}

      {block.type === 'sponsor' && (
        <>
          <Field label="Logo"><PhotoPicker value={d.logo as string} onChange={(src) => set({ logo: src })} /></Field>
          <Field label="Sponsor name"><input className={inputCls} value={d.name as string} onChange={(e) => set({ name: e.target.value })} /></Field>
          <Field label="Sponsorship tier">
            <select className={inputCls} value={d.tier as string} onChange={(e) => set({ tier: e.target.value })}>
              <option value="gold">Gold Sponsor</option>
              <option value="silver">Silver Sponsor</option>
              <option value="bronze">Bronze Sponsor</option>
              <option value="partner">Club Partner</option>
            </select>
          </Field>
          <Field label="Thank-you message"><textarea className={inputCls} rows={4} value={d.description as string} onChange={(e) => set({ description: e.target.value })} /></Field>
        </>
      )}

      {block.type === 'crest' && (
        <>
          <Field label="Badge style">
            <div className="flex gap-1">
              {(['full', 'light', 'mono'] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => set({ variant: v })}
                  className={`flex-1 rounded border py-1.5 text-[11px] font-semibold capitalize ${d.variant === v ? 'border-amber-500 bg-amber-500/10 text-amber-400' : 'border-neutral-700 text-neutral-400'}`}
                >
                  {v === 'full' ? 'Full colour' : v === 'light' ? 'Reversed' : 'Single colour'}
                </button>
              ))}
            </div>
          </Field>
          <div className="flex justify-center rounded-md border border-neutral-700 bg-neutral-800/60 py-4">
            <ClubCrest
              size={Math.min(120, (d.size as number) * 0.6)}
              variant={d.variant as 'full' | 'mono' | 'light'}
              showBand={d.showBand as boolean}
            />
          </div>
          <Slider label="Badge size" value={d.size as number} min={80} max={260} step={5} onChange={(v) => set({ size: v })} suffix="px" />
          <label className="flex cursor-pointer items-center gap-2 rounded-md border border-neutral-700 p-2.5">
            <input
              type="checkbox"
              checked={d.showBand as boolean}
              onChange={(e) => set({ showBand: e.target.checked })}
              className="h-4 w-4 accent-amber-500"
            />
            <span className="text-[12px] font-medium text-neutral-200">Show club name band</span>
          </label>
          <Field label="Name below badge">
            <input className={inputCls} value={d.name as string} onChange={(e) => set({ name: e.target.value })} />
          </Field>
          <Field label="Caption">
            <input className={inputCls} value={d.caption as string} onChange={(e) => set({ caption: e.target.value })} placeholder="Optional…" />
          </Field>
        </>
      )}
    </div>
  );
}

// ─── Page settings ───────────────────────────────────────────────────────────

function LayoutPreview({ layoutId, active }: { layoutId: string; active: boolean }) {
  const layout = layoutById(layoutId as never);
  return (
    <div className={`overflow-hidden rounded border-2 ${active ? 'border-amber-500' : 'border-neutral-700'}`} style={{ width: 52, height: 74 }}>
      <div
        className="grid h-full w-full gap-[2px] bg-neutral-800 p-[3px]"
        style={{ gridTemplateAreas: layout.gridTemplateAreas, gridTemplateColumns: layout.gridTemplateColumns, gridTemplateRows: layout.gridTemplateRows }}
      >
        {layout.slots.filter((s) => !s.overlay).map((s) => (
          <div key={s.id} className={`rounded-[1px] ${active ? 'bg-amber-500/70' : 'bg-neutral-500'}`} style={{ gridArea: s.id }} />
        ))}
      </div>
    </div>
  );
}

function PageSettings() {
  const page = useActivePage();
  const setPageLayout = useStore((s) => s.setPageLayout);
  const setPageType = useStore((s) => s.setPageType);
  const setPageBackground = useStore((s) => s.setPageBackground);
  const duplicatePage = useStore((s) => s.duplicatePage);
  const deletePage = useStore((s) => s.deletePage);

  if (!page) return null;

  const pageTypes: Array<{ id: PageType; label: string }> = [
    { id: 'normal', label: 'Normal page' },
    { id: 'cover', label: 'Cover' },
    { id: 'back', label: 'Back cover' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h3 className="mb-2 flex items-center gap-1.5 text-[13px] font-bold text-neutral-100">
          <LayoutGrid size={14} className="text-amber-400" /> Page layout
        </h3>
        <div className="grid grid-cols-4 gap-2">
          {LAYOUTS.map((l) => (
            <button key={l.id} onClick={() => setPageLayout(page.id, l.id)} title={`${l.name} — ${l.description}`} className="flex flex-col items-center gap-1">
              <LayoutPreview layoutId={l.id} active={page.layoutId === l.id} />
              <span className={`text-[8.5px] font-semibold leading-tight ${page.layoutId === l.id ? 'text-amber-400' : 'text-neutral-500'}`}>{l.name}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-neutral-500">{layoutById(page.layoutId).description}</p>
      </div>

      <Field label="Page type">
        <div className="flex gap-1">
          {pageTypes.map((t) => (
            <button key={t.id} onClick={() => setPageType(page.id, t.id)} className={`flex-1 rounded border py-1.5 text-[11px] font-semibold ${page.pageType === t.id ? 'border-amber-500 bg-amber-500/10 text-amber-400' : 'border-neutral-700 text-neutral-400'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Page background">
        <div className="flex flex-wrap gap-1.5">
          {PAGE_BACKGROUNDS.map((b) => (
            <button
              key={b.hex}
              title={b.name}
              onClick={() => setPageBackground(page.id, b.hex)}
              className={`h-8 w-8 rounded-md border-2 ${page.background === b.hex ? 'border-amber-500 scale-110' : 'border-neutral-600'}`}
              style={{ background: b.hex }}
            />
          ))}
        </div>
      </Field>

      <div className="flex gap-2 border-t border-neutral-800 pt-4">
        <button onClick={() => duplicatePage(page.id)} className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-neutral-700 py-2 text-[12px] font-semibold text-neutral-200 hover:bg-neutral-800">
          <Copy size={13} /> Duplicate page
        </button>
        <button onClick={() => deletePage(page.id)} className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-neutral-700 py-2 text-[12px] font-semibold text-red-400 hover:bg-red-600 hover:text-white">
          <Trash2 size={13} /> Delete page
        </button>
      </div>
    </div>
  );
}

// ─── Main ────────────────────────────────────────────────────────────────────

export default function PropertiesPanel() {
  const selected = useSelectedBlock();
  return (
    <aside className="no-print flex w-[288px] shrink-0 flex-col border-l border-neutral-800 bg-neutral-900">
      <div className="border-b border-neutral-800 px-4 py-3">
        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">
          {selected ? 'Block properties' : 'Page settings'}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {selected ? <BlockEditor block={selected.block} /> : <PageSettings />}
      </div>
    </aside>
  );
}
