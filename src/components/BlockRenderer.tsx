'use client';

import { ImageIcon, Quote as QuoteIcon } from 'lucide-react';
import ClubCrest from '@/components/ClubCrest';
import type { Block } from '@/lib/types';

// ─── Tiny rich-text parser: **bold** and *italic* ────────────────────────────

function renderInline(text: string, keyPrefix: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={`${keyPrefix}-${i}`} className="font-bold">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={`${keyPrefix}-${i}`}>{part.slice(1, -1)}</em>;
    }
    return <span key={`${keyPrefix}-${i}`}>{part}</span>;
  });
}

function Paragraphs({ body, className }: { body: string; className?: string }) {
  const paras = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  return (
    <div className={className}>
      {paras.map((p, i) => (
        <p key={i} className="mb-[0.6em] last:mb-0 leading-[1.55]">
          {renderInline(p, `p${i}`)}
        </p>
      ))}
    </div>
  );
}

// ─── Block renderers ─────────────────────────────────────────────────────────

function TextBlock({ block, onDark }: { block: Block; onDark?: boolean }) {
  const d = block.data as { heading: string; subheading: string; body: string; align: string; headingSize: number; bodySize: number };
  const alignClass = d.align === 'center' ? 'text-center items-center' : d.align === 'right' ? 'text-right items-end' : 'text-left items-start';
  return (
    <div className={`flex h-full w-full flex-col justify-start overflow-hidden ${alignClass} ${onDark ? 'text-white' : 'text-neutral-900'}`}>
      {d.heading && (
        <h2
          className="font-display font-bold leading-[1.05] tracking-tight"
          style={{ fontSize: d.headingSize, color: onDark ? '#ffffff' : undefined }}
        >
          {d.heading}
        </h2>
      )}
      {d.subheading && (
        <p
          className="mt-[0.35em] font-sans font-semibold uppercase tracking-[0.22em]"
          style={{ fontSize: Math.max(9, d.bodySize * 0.85), color: onDark ? '#e8d9a0' : block.accent }}
        >
          {d.subheading}
        </p>
      )}
      {(d.heading || d.subheading) && <div className="my-[0.7em] h-[3px] w-16 shrink-0" style={{ background: block.accent }} />}
      {d.body && (
        <div className="font-sans" style={{ fontSize: d.bodySize, color: onDark ? 'rgba(255,255,255,0.92)' : '#3f3f46' }}>
          <Paragraphs body={d.body} />
        </div>
      )}
    </div>
  );
}

function ImageBlock({ block }: { block: Block }) {
  const d = block.data as { src: string; caption: string; fit: string; zoom: number; posX: number; posY: number };
  if (!d.src) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-neutral-100 text-neutral-400">
        <ImageIcon size={28} />
        <span className="text-[11px] font-medium">No image — drop a photo here</span>
      </div>
    );
  }
  const fitClass = d.fit === 'contain' ? 'object-contain' : d.fit === 'fill' ? 'object-fill' : 'object-cover';
  const cropStyle =
    d.fit === 'cover' && d.zoom > 1
      ? { transform: `scale(${d.zoom})`, transformOrigin: `${d.posX}% ${d.posY}%` }
      : d.fit === 'cover'
        ? { objectPosition: `${d.posX}% ${d.posY}%` }
        : undefined;
  return (
    <figure className="relative h-full w-full overflow-hidden bg-neutral-100">
      <img src={d.src} alt={d.caption || 'Programme image'} className={`h-full w-full ${fitClass}`} style={cropStyle} draggable={false} />
      {d.caption && (
        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2 pt-6 text-[10px] font-medium leading-snug text-white">
          {d.caption}
        </figcaption>
      )}
    </figure>
  );
}

function ArchiveBlock({ block }: { block: Block }) {
  const d = block.data as { year: string; title: string; description: string; image: string };
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-sm border border-neutral-200 bg-white">
      {d.image && (
        <div className="relative h-[38%] shrink-0 overflow-hidden">
          <img src={d.image} alt={d.title} className="h-full w-full object-cover" draggable={false} />
          <span className="absolute left-3 top-3 px-2.5 py-1 font-display text-[15px] font-bold text-white shadow" style={{ background: block.accent }}>
            {d.year}
          </span>
        </div>
      )}
      <div className="flex min-h-0 flex-1 flex-col p-4">
        {!d.image && (
          <span className="mb-2 inline-block w-fit px-2.5 py-1 font-display text-[15px] font-bold text-white" style={{ background: block.accent }}>
            {d.year}
          </span>
        )}
        <h3 className="font-display text-[20px] font-bold leading-tight text-neutral-900">{d.title}</h3>
        <div className="mb-2 mt-2 h-[2px] w-10" style={{ background: block.accent }} />
        <p className="font-sans text-[12px] leading-relaxed text-neutral-600">{d.description}</p>
      </div>
    </div>
  );
}

function QuoteBlock({ block, onDark }: { block: Block; onDark?: boolean }) {
  const d = block.data as { text: string; attribution: string };
  return (
    <div className={`flex h-full w-full flex-col justify-center overflow-hidden px-2 ${onDark ? 'text-white' : 'text-neutral-900'}`}>
      <QuoteIcon size={30} style={{ color: block.accent }} className="mb-3 shrink-0" fill="currentColor" strokeWidth={0} />
      <blockquote className="font-display text-[24px] font-medium italic leading-[1.3]">{d.text}</blockquote>
      {d.attribution && (
        <cite className="mt-4 font-sans text-[11px] font-semibold uppercase not-italic tracking-[0.2em]" style={{ color: onDark ? '#e8d9a0' : block.accent }}>
          — {d.attribution}
        </cite>
      )}
    </div>
  );
}

function TimelineBlock({ block, onDark }: { block: Block; onDark?: boolean }) {
  const d = block.data as { title: string; entries: Array<{ id: string; year: string; title: string; description: string; image: string }> };
  const entries = [...d.entries].sort((a, b) => Number(a.year) - Number(b.year));
  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      {d.title && (
        <h3 className="mb-4 shrink-0 font-display text-[26px] font-bold leading-tight" style={{ color: onDark ? '#ffffff' : undefined }}>
          {d.title}
          <span className="mt-2 block h-[3px] w-14" style={{ background: block.accent }} />
        </h3>
      )}
      <div className="relative min-h-0 flex-1 overflow-hidden pl-6">
        <div className="absolute bottom-1 left-[7px] top-1 w-[2px]" style={{ background: onDark ? 'rgba(255,255,255,0.25)' : '#e5e5e5' }} />
        <div className="flex h-full flex-col justify-between gap-3">
          {entries.map((e) => (
            <div key={e.id} className="relative flex gap-3">
              <span
                className="absolute -left-6 top-[5px] h-[14px] w-[14px] rounded-full border-[3px] shadow"
                style={{ background: block.accent, borderColor: onDark ? '#12304f' : '#ffffff' }}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-[17px] font-bold" style={{ color: block.accent }}>{e.year}</span>
                  <span className="font-display text-[15px] font-semibold" style={{ color: onDark ? '#ffffff' : undefined }}>{e.title}</span>
                </div>
                {e.description && (
                  <p className="mt-0.5 font-sans text-[11px] leading-relaxed" style={{ color: onDark ? 'rgba(255,255,255,0.75)' : undefined }}>
                    {e.description}
                  </p>
                )}
              </div>
              {e.image && (
                <img src={e.image} alt={e.title} className="h-12 w-16 shrink-0 rounded-sm object-cover" draggable={false} />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfileBlock({ block }: { block: Block }) {
  const d = block.data as { photo: string; name: string; team: string; years: string; position: string; number: string; bio: string };
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-sm border border-neutral-200 bg-white">
      <div className="relative h-[42%] shrink-0 overflow-hidden bg-neutral-100">
        {d.photo ? (
          <img src={d.photo} alt={d.name} className="h-full w-full object-cover object-top" draggable={false} />
        ) : (
          <div className="flex h-full items-center justify-center text-neutral-400"><ImageIcon size={26} /></div>
        )}
        {d.number && (
          <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full font-display text-[16px] font-bold text-white shadow" style={{ background: block.accent }}>
            {d.number}
          </span>
        )}
      </div>
      <div className="flex min-h-0 flex-1 flex-col p-4">
        <h3 className="font-display text-[22px] font-bold leading-tight text-neutral-900">{d.name}</h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {d.team && <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-white" style={{ background: block.accent }}>{d.team}</span>}
          {d.years && <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-700">{d.years}</span>}
          {d.position && <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-700">{d.position}</span>}
        </div>
        <p className="mt-2.5 font-sans text-[12px] leading-relaxed text-neutral-600">{d.bio}</p>
      </div>
    </div>
  );
}

function TeamBlock({ block }: { block: Block }) {
  const d = block.data as { photo: string; season: string; manager: string; players: string[] };
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-sm border border-neutral-200 bg-white">
      <div className="relative h-[34%] shrink-0 overflow-hidden bg-neutral-100">
        {d.photo ? (
          <img src={d.photo} alt={d.season} className="h-full w-full object-cover" draggable={false} />
        ) : (
          <div className="flex h-full items-center justify-center text-neutral-400"><ImageIcon size={26} /></div>
        )}
        <span className="absolute bottom-0 left-0 px-3 py-1.5 font-display text-[14px] font-bold text-white" style={{ background: block.accent }}>
          {d.season}
        </span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col p-4">
        <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
          Manager · <span className="text-neutral-900">{d.manager}</span>
        </p>
        <ul className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5">
          {d.players.map((p, i) => (
            <li key={i} className="flex items-baseline gap-1.5 font-sans text-[11.5px] leading-snug text-neutral-700">
              <span className="inline-block h-1.5 w-1.5 shrink-0 translate-y-[-1px] rounded-full" style={{ background: block.accent }} />
              {p}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SponsorBlock({ block }: { block: Block }) {
  const d = block.data as { logo: string; name: string; description: string; tier: string };
  const tierLabel = { gold: 'Gold Sponsor', silver: 'Silver Sponsor', bronze: 'Bronze Sponsor', partner: 'Club Partner' }[d.tier] ?? 'Sponsor';
  const initials = d.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';
  return (
    <div className="flex h-full w-full flex-col items-center overflow-hidden rounded-sm border border-neutral-200 bg-white p-4 text-center">
      <div className="flex h-[34%] max-h-28 w-full shrink-0 items-center justify-center overflow-hidden">
        {d.logo ? (
          <img src={d.logo} alt={d.name} className="max-h-full max-w-full object-contain" draggable={false} />
        ) : (
          <span className="flex h-16 w-16 items-center justify-center rounded-full font-display text-[24px] font-bold text-white" style={{ background: block.accent }}>
            {initials}
          </span>
        )}
      </div>
      <h3 className="mt-2 font-display text-[19px] font-bold leading-tight text-neutral-900">{d.name}</h3>
      <span className="mt-1.5 rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white" style={{ background: block.accent }}>
        {tierLabel}
      </span>
      <p className="mt-2.5 font-sans text-[11.5px] leading-relaxed text-neutral-600">{d.description}</p>
    </div>
  );
}

function CrestBlock({ block, onDark }: { block: Block; onDark?: boolean }) {
  const d = block.data as { variant: 'full' | 'mono' | 'light'; showBand: boolean; size: number; name: string; caption: string };
  return (
    <div className={`flex h-full w-full flex-col items-center justify-center overflow-hidden ${onDark ? 'text-white' : 'text-neutral-900'}`}>
      <ClubCrest size={d.size} variant={d.variant} showBand={d.showBand} className="shrink-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]" />
      {d.name && (
        <p
          className="mt-2 text-center font-display text-[13px] font-bold uppercase leading-tight tracking-[0.18em]"
          style={{ color: onDark ? '#f4efe2' : block.accent }}
        >
          {d.name}
        </p>
      )}
      {d.caption && (
        <p className="mt-1 text-center font-sans text-[10px] leading-snug" style={{ color: onDark ? 'rgba(255,255,255,0.82)' : '#71717a' }}>
          {d.caption}
        </p>
      )}
    </div>
  );
}

// ─── Main export ─────────────────────────────────────────────────────────────

export default function BlockRenderer({ block, onDark }: { block: Block; onDark?: boolean }) {
  switch (block.type) {
    case 'text': return <TextBlock block={block} onDark={onDark} />;
    case 'image': return <ImageBlock block={block} />;
    case 'archive': return <ArchiveBlock block={block} />;
    case 'quote': return <QuoteBlock block={block} onDark={onDark} />;
    case 'timeline': return <TimelineBlock block={block} onDark={onDark} />;
    case 'profile': return <ProfileBlock block={block} />;
    case 'team': return <TeamBlock block={block} />;
    case 'sponsor': return <SponsorBlock block={block} />;
    case 'crest': return <CrestBlock block={block} onDark={onDark} />;
    default: return null;
  }
}
