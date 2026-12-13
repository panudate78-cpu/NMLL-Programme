'use client';

import { useRef, useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import {
  AlignLeft,
  Archive,
  CalendarRange,
  Image as ImageIcon,
  LayoutGrid,
  ListOrdered,
  PenLine,
  Plus,
  Quote,
  ScrollText,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
  User,
  Users,
} from 'lucide-react';
import { CrestMark } from '@/components/ClubCrest';
import { fileToDataUrl } from '@/lib/imageUtils';
import { useStore } from '@/lib/store';
import { uid, type BlockType, type LibraryPhoto } from '@/lib/types';

type Tab = 'photos' | 'blocks' | 'stories' | 'timeline';

const BLOCK_TEMPLATES: Array<{ type: BlockType; name: string; desc: string; icon: React.ReactNode }> = [
  { type: 'text', name: 'Text', desc: 'Heading, subheading & body', icon: <AlignLeft size={18} /> },
  { type: 'image', name: 'Image', desc: 'Photo with caption & crop', icon: <ImageIcon size={18} /> },
  { type: 'archive', name: 'Historical Archive', desc: 'Year, title & photo', icon: <Archive size={18} /> },
  { type: 'quote', name: 'Quote', desc: 'Large quotation + attribution', icon: <Quote size={18} /> },
  { type: 'timeline', name: 'Timeline', desc: 'Year-by-year history', icon: <ListOrdered size={18} /> },
  { type: 'profile', name: 'Player Profile', desc: 'Photo, years & biography', icon: <User size={18} /> },
  { type: 'team', name: 'Team', desc: 'Photo, manager & squad list', icon: <Users size={18} /> },
  { type: 'crest', name: 'Club Crest', desc: 'Badge, name & founding year', icon: <CrestMark size={18} /> },
  { type: 'sponsor', name: 'Sponsor', desc: 'Logo, tier & thanks', icon: <Trophy size={18} /> },
];

function DraggableCard({
  id,
  children,
  className,
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id });
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`cursor-grab touch-none select-none active:cursor-grabbing ${isDragging ? 'opacity-40' : ''} ${className ?? ''}`}
    >
      {children}
    </div>
  );
}

export default function LibraryPanel({ onOpenTimeline }: { onOpenTimeline: () => void }) {
  const [tab, setTab] = useState<Tab>('photos');
  const [newStoryTitle, setNewStoryTitle] = useState('');
  const [newStoryBody, setNewStoryBody] = useState('');
  const [showStoryForm, setShowStoryForm] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const library = useStore((s) => s.library);
  const addPhotos = useStore((s) => s.addPhotos);
  const removePhoto = useStore((s) => s.removePhoto);
  const addStory = useStore((s) => s.addStory);
  const removeStory = useStore((s) => s.removeStory);
  const generateTimelinePages = useStore((s) => s.generateTimelinePages);

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    const photos: LibraryPhoto[] = [];
    for (const file of Array.from(files)) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) continue;
      try {
        const src = await fileToDataUrl(file);
        photos.push({ id: uid(), src, name: file.name.replace(/\.[^.]+$/, '') });
      } catch {
        /* skip unreadable file */
      }
    }
    if (photos.length) addPhotos(photos);
  };

  const tabs: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
    { id: 'photos', label: 'Photos', icon: <ImageIcon size={14} /> },
    { id: 'blocks', label: 'Blocks', icon: <LayoutGrid size={14} /> },
    { id: 'stories', label: 'Stories', icon: <ScrollText size={14} /> },
    { id: 'timeline', label: 'Timeline', icon: <CalendarRange size={14} /> },
  ];

  return (
    <aside className="no-print flex w-[264px] shrink-0 flex-col border-r border-neutral-800 bg-neutral-900">
      {/* tabs */}
      <div className="grid grid-cols-4 gap-1 border-b border-neutral-800 p-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex flex-col items-center gap-1 rounded-md py-2 text-[10px] font-semibold ${
              tab === t.id ? 'bg-neutral-800 text-amber-400' : 'text-neutral-400 hover:bg-neutral-800/60 hover:text-neutral-200'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {/* ── Photos ─────────────────────────────────────────────────────── */}
        {tab === 'photos' && (
          <>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => handleFiles(e.target.files)} />
            <button
              onClick={() => fileRef.current?.click()}
              className="mb-3 flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-neutral-600 py-2.5 text-[12px] font-semibold text-neutral-300 hover:border-amber-500 hover:text-amber-400"
            >
              <Upload size={14} /> Upload photos
            </button>
            <p className="mb-3 text-[11px] leading-relaxed text-neutral-500">
              Drag a photo onto any page slot. JPG, PNG &amp; WebP supported — images are resized automatically.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {library.photos.map((photo) => (
                <DraggableCard key={photo.id} id={`lib-photo:${photo.id}`} className="group relative">
                  <div className="overflow-hidden rounded-md border border-neutral-700">
                    <img src={photo.src} alt={photo.name} className="h-20 w-full object-cover" draggable={false} />
                  </div>
                  <div className="mt-1 truncate text-[10px] font-medium text-neutral-400">{photo.name}</div>
                  {!photo.builtin && (
                    <button
                      className="absolute right-1 top-1 rounded bg-black/60 p-1 text-neutral-300 opacity-0 hover:bg-red-600 hover:text-white group-hover:opacity-100"
                      title="Remove photo"
                      onClick={() => removePhoto(photo.id)}
                    >
                      <Trash2 size={11} />
                    </button>
                  )}
                </DraggableCard>
              ))}
            </div>
            {library.photos.length === 0 && <p className="text-center text-[12px] text-neutral-500">No photos yet.</p>}
          </>
        )}

        {/* ── Blocks ─────────────────────────────────────────────────────── */}
        {tab === 'blocks' && (
          <>
            <p className="mb-3 text-[11px] leading-relaxed text-neutral-500">
              Drag a block onto a page slot. Content automatically sizes to fit the layout — no manual positioning needed.
            </p>
            <div className="space-y-2">
              {BLOCK_TEMPLATES.map((t) => (
                <DraggableCard key={t.type} id={`lib-block:${t.type}`}>
                  <div className="flex items-center gap-3 rounded-md border border-neutral-700 bg-neutral-800/60 p-2.5 hover:border-amber-500/60">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-neutral-700 text-amber-400">{t.icon}</div>
                    <div className="min-w-0">
                      <div className="text-[12px] font-semibold text-neutral-100">{t.name}</div>
                      <div className="truncate text-[11px] text-neutral-400">{t.desc}</div>
                    </div>
                  </div>
                </DraggableCard>
              ))}
            </div>
          </>
        )}

        {/* ── Stories ────────────────────────────────────────────────────── */}
        {tab === 'stories' && (
          <>
            <button
              onClick={() => setShowStoryForm((v) => !v)}
              className="mb-3 flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-neutral-600 py-2.5 text-[12px] font-semibold text-neutral-300 hover:border-amber-500 hover:text-amber-400"
            >
              <PenLine size={14} /> New story
            </button>
            {showStoryForm && (
              <div className="mb-3 space-y-2 rounded-md border border-neutral-700 bg-neutral-800/60 p-3">
                <input
                  value={newStoryTitle}
                  onChange={(e) => setNewStoryTitle(e.target.value)}
                  placeholder="Story title"
                  className="w-full rounded border border-neutral-600 bg-neutral-900 px-2 py-1.5 text-[12px] text-neutral-100 outline-none focus:border-amber-500"
                />
                <textarea
                  value={newStoryBody}
                  onChange={(e) => setNewStoryBody(e.target.value)}
                  placeholder="Paste your story here — paragraphs are kept automatically…"
                  rows={5}
                  className="w-full rounded border border-neutral-600 bg-neutral-900 px-2 py-1.5 text-[12px] text-neutral-100 outline-none focus:border-amber-500"
                />
                <button
                  className="w-full rounded bg-amber-500 py-1.5 text-[12px] font-bold text-neutral-900 hover:bg-amber-400 disabled:opacity-40"
                  disabled={!newStoryTitle.trim() || !newStoryBody.trim()}
                  onClick={() => {
                    addStory({ id: uid(), title: newStoryTitle.trim(), body: newStoryBody.trim() });
                    setNewStoryTitle('');
                    setNewStoryBody('');
                    setShowStoryForm(false);
                  }}
                >
                  Save story
                </button>
              </div>
            )}
            <p className="mb-3 text-[11px] leading-relaxed text-neutral-500">Drag a story onto a page to turn it into a text block.</p>
            <div className="space-y-2">
              {library.stories.map((story) => (
                <DraggableCard key={story.id} id={`lib-story:${story.id}`} className="group relative">
                  <div className="rounded-md border border-neutral-700 bg-neutral-800/60 p-2.5">
                    <div className="text-[12px] font-semibold text-neutral-100">{story.title}</div>
                    <div className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-neutral-400">{story.body}</div>
                  </div>
                  {!story.builtin && (
                    <button
                      className="absolute right-1.5 top-1.5 rounded bg-black/60 p-1 text-neutral-300 opacity-0 hover:bg-red-600 hover:text-white group-hover:opacity-100"
                      title="Delete story"
                      onClick={() => removeStory(story.id)}
                    >
                      <Trash2 size={11} />
                    </button>
                  )}
                </DraggableCard>
              ))}
            </div>
          </>
        )}

        {/* ── Timeline ───────────────────────────────────────────────────── */}
        {tab === 'timeline' && (
          <>
            <button
              onClick={onOpenTimeline}
              className="mb-2 flex w-full items-center justify-center gap-2 rounded-md bg-amber-500 py-2.5 text-[12px] font-bold text-neutral-900 hover:bg-amber-400"
            >
              <Sparkles size={14} /> Open Timeline Builder
            </button>
            <button
              onClick={generateTimelinePages}
              disabled={library.timeline.length === 0}
              className="mb-3 flex w-full items-center justify-center gap-2 rounded-md border border-neutral-600 py-2 text-[12px] font-semibold text-neutral-200 hover:border-amber-500 hover:text-amber-400 disabled:opacity-40"
            >
              <Plus size={14} /> Generate timeline pages
            </button>
            <p className="mb-3 text-[11px] leading-relaxed text-neutral-500">
              {library.timeline.length} entries. Drag an entry onto a page to create a Historical Archive block, or generate full timeline pages automatically.
            </p>
            <div className="relative space-y-3 pl-5">
              <div className="absolute bottom-1 left-[7px] top-1 w-px bg-neutral-700" />
              {[...library.timeline]
                .sort((a, b) => Number(a.year) - Number(b.year))
                .map((entry) => (
                  <DraggableCard key={entry.id} id={`lib-timeline:${entry.id}`} className="relative">
                    <span className="absolute -left-5 top-2 h-[13px] w-[13px] rounded-full border-2 border-neutral-900 bg-amber-500" />
                    <div className="rounded-md border border-neutral-700 bg-neutral-800/60 p-2.5">
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-[14px] font-bold text-amber-400">{entry.year}</span>
                        <span className="text-[12px] font-semibold text-neutral-100">{entry.title}</span>
                      </div>
                      <div className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-neutral-400">{entry.description}</div>
                    </div>
                  </DraggableCard>
                ))}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
