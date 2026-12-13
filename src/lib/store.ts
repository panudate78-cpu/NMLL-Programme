'use client';

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { layoutById } from './layouts';
import { blankProgramme, seedLibrary, seedProgramme } from './seed';
import {
  createBlock,
  uid,
  type Block,
  type BlockData,
  type BlockType,
  type LayoutId,
  type Library,
  type LibraryPhoto,
  type LibraryStory,
  type Page,
  type PageType,
  type Programme,
  type TimelineEntry,
} from './types';

const STORAGE_KEY = 'programme-designer:v2';
const HISTORY_LIMIT = 60;

export type SaveStatus = 'saved' | 'saving' | 'error';

interface EditorState {
  programmes: Record<string, Programme>;
  activeId: string;
  library: Library;
  selectedPageId: string;
  selectedBlockId: string | null;
  zoom: number;
  past: Programme[];
  future: Programme[];
  saveStatus: SaveStatus;
  lastSaved: number | null;
  storageBytes: number;
  hydrated: boolean;

  // selection
  selectPage: (pageId: string) => void;
  selectBlock: (blockId: string | null) => void;
  setZoom: (zoom: number) => void;

  // programme meta
  setProgrammeMeta: (patch: Partial<Pick<Programme, 'title' | 'clubName'>>) => void;

  // pages
  addPage: (layoutId?: LayoutId) => void;
  deletePage: (pageId: string) => void;
  duplicatePage: (pageId: string) => void;
  movePage: (fromId: string, toId: string) => void;
  setPageLayout: (pageId: string, layoutId: LayoutId) => void;
  setPageType: (pageId: string, type: PageType) => void;
  setPageBackground: (pageId: string, color: string) => void;

  // blocks
  addBlockToSlot: (pageId: string, slotId: string, block: Block) => void;
  moveBlock: (blockId: string, toPageId: string, toSlotId: string) => void;
  updateBlock: (blockId: string, patch: Partial<BlockData>) => void;
  updateBlockAccent: (blockId: string, accent: string) => void;
  deleteBlock: (blockId: string) => void;
  duplicateBlock: (blockId: string) => void;

  // library
  addPhotos: (photos: LibraryPhoto[]) => void;
  removePhoto: (id: string) => void;
  addStory: (story: LibraryStory) => void;
  removeStory: (id: string) => void;
  addTimelineEntry: (entry: TimelineEntry) => void;
  updateTimelineEntry: (id: string, patch: Partial<TimelineEntry>) => void;
  removeTimelineEntry: (id: string) => void;
  generateTimelinePages: () => void;

  // programmes
  newProgramme: () => void;
  switchProgramme: (id: string) => void;
  deleteProgramme: (id: string) => void;
  duplicateProgramme: (id: string) => void;
  loadDemo: () => void;

  // history
  undo: () => void;
  redo: () => void;
}

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

function loadInitial(): { programmes: Record<string, Programme>; activeId: string; library: Library } {
  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw) as { programmes: Record<string, Programme>; activeId: string; library: Library };
      if (parsed.programmes && parsed.activeId && parsed.programmes[parsed.activeId]) {
        return parsed;
      }
    }
  } catch {
    /* fall through to seed */
  }
  const programme = seedProgramme();
  return { programmes: { [programme.id]: programme }, activeId: programme.id, library: seedLibrary() };
}

const initial = loadInitial();

export const useStore = create<EditorState>()(
  immer((set, get) => {
    const pushHistory = () => {
      const s = get();
      const current = s.programmes[s.activeId];
      if (!current) return;
      set((state) => {
        state.past.push(clone(current));
        if (state.past.length > HISTORY_LIMIT) state.past.shift();
        state.future = [];
      });
    };

    const touch = (state: EditorState) => {
      const p = state.programmes[state.activeId];
      if (p) p.updatedAt = Date.now();
    };

    const findBlock = (state: EditorState, blockId: string): { page: Page; block: Block; index: number } | null => {
      const prog = state.programmes[state.activeId];
      if (!prog) return null;
      for (const page of prog.pages) {
        const index = page.blocks.findIndex((b) => b.id === blockId);
        if (index >= 0) return { page, block: page.blocks[index], index };
      }
      return null;
    };

    return {
      programmes: initial.programmes,
      activeId: initial.activeId,
      library: initial.library,
      selectedPageId: initial.programmes[initial.activeId]?.pages[0]?.id ?? '',
      selectedBlockId: null,
      zoom: 0.72,
      past: [],
      future: [],
      saveStatus: 'saved',
      lastSaved: null,
      storageBytes: 0,
      hydrated: false,

      selectPage: (pageId) =>
        set((state) => {
          state.selectedPageId = pageId;
          state.selectedBlockId = null;
        }),

      selectBlock: (blockId) => set((state) => { state.selectedBlockId = blockId; }),

      setZoom: (zoom) => set((state) => { state.zoom = Math.min(1.6, Math.max(0.3, zoom)); }),

      setProgrammeMeta: (patch) => {
        pushHistory();
        set((state) => {
          const p = state.programmes[state.activeId];
          if (!p) return;
          Object.assign(p, patch);
          touch(state);
        });
      },

      addPage: (layoutId = '1col') => {
        pushHistory();
        set((state) => {
          const p = state.programmes[state.activeId];
          if (!p) return;
          const page: Page = { id: uid(), layoutId, pageType: 'normal', background: '#ffffff', blocks: [] };
          const idx = p.pages.findIndex((pg) => pg.id === state.selectedPageId);
          p.pages.splice(idx >= 0 ? idx + 1 : p.pages.length, 0, page);
          state.selectedPageId = page.id;
          state.selectedBlockId = null;
          touch(state);
        });
      },

      deletePage: (pageId) => {
        pushHistory();
        set((state) => {
          const p = state.programmes[state.activeId];
          if (!p || p.pages.length <= 1) return;
          const idx = p.pages.findIndex((pg) => pg.id === pageId);
          p.pages.splice(idx, 1);
          if (state.selectedPageId === pageId) {
            state.selectedPageId = p.pages[Math.max(0, idx - 1)].id;
            state.selectedBlockId = null;
          }
          touch(state);
        });
      },

      duplicatePage: (pageId) => {
        pushHistory();
        set((state) => {
          const p = state.programmes[state.activeId];
          if (!p) return;
          const idx = p.pages.findIndex((pg) => pg.id === pageId);
          if (idx < 0) return;
          const copy = clone(p.pages[idx]);
          copy.id = uid();
          copy.blocks.forEach((b) => (b.id = uid()));
          p.pages.splice(idx + 1, 0, copy);
          state.selectedPageId = copy.id;
          state.selectedBlockId = null;
          touch(state);
        });
      },

      movePage: (fromId, toId) => {
        if (fromId === toId) return;
        pushHistory();
        set((state) => {
          const p = state.programmes[state.activeId];
          if (!p) return;
          const from = p.pages.findIndex((pg) => pg.id === fromId);
          const to = p.pages.findIndex((pg) => pg.id === toId);
          if (from < 0 || to < 0) return;
          const [moved] = p.pages.splice(from, 1);
          p.pages.splice(to, 0, moved);
          touch(state);
        });
      },

      setPageLayout: (pageId, layoutId) => {
        pushHistory();
        set((state) => {
          const p = state.programmes[state.activeId];
          const page = p?.pages.find((pg) => pg.id === pageId);
          if (!page) return;
          const layout = layoutById(layoutId);
          const validSlots = new Set(layout.slots.map((s) => s.id));
          const kept: Block[] = [];
          const orphans: Block[] = [];
          for (const b of page.blocks) (validSlots.has(b.slotId) ? kept : orphans).push(b);
          // re-home orphaned blocks into the first free slot
          for (const orphan of orphans) {
            const free = layout.slots.find((s) => !kept.some((b) => b.slotId === s.id));
            if (free) {
              orphan.slotId = free.id;
              kept.push(orphan);
            }
          }
          page.layoutId = layoutId;
          page.blocks = kept;
          touch(state);
        });
      },

      setPageType: (pageId, type) => {
        pushHistory();
        set((state) => {
          const page = state.programmes[state.activeId]?.pages.find((pg) => pg.id === pageId);
          if (!page) return;
          page.pageType = type;
          touch(state);
        });
      },

      setPageBackground: (pageId, color) => {
        pushHistory();
        set((state) => {
          const page = state.programmes[state.activeId]?.pages.find((pg) => pg.id === pageId);
          if (!page) return;
          page.background = color;
          touch(state);
        });
      },

      addBlockToSlot: (pageId, slotId, block) => {
        pushHistory();
        set((state) => {
          const page = state.programmes[state.activeId]?.pages.find((pg) => pg.id === pageId);
          if (!page) return;
          // replace any existing block in the slot (snap = swap)
          page.blocks = page.blocks.filter((b) => b.slotId !== slotId);
          block.slotId = slotId;
          page.blocks.push(block);
          state.selectedPageId = pageId;
          state.selectedBlockId = block.id;
          touch(state);
        });
      },

      moveBlock: (blockId, toPageId, toSlotId) => {
        pushHistory();
        set((state) => {
          const prog = state.programmes[state.activeId];
          if (!prog) return;
          const found = findBlock(state, blockId);
          const target = prog.pages.find((pg) => pg.id === toPageId);
          if (!found || !target) return;
          // swap: existing block in target slot goes to the source slot
          const occupant = target.blocks.find((b) => b.slotId === toSlotId && b.id !== blockId);
          const sourceSlot = found.block.slotId;
          found.page.blocks = found.page.blocks.filter((b) => b.id !== blockId);
          if (occupant) {
            occupant.slotId = sourceSlot;
            if (found.page !== target) found.page.blocks.push(occupant);
          }
          found.block.slotId = toSlotId;
          target.blocks.push(found.block);
          state.selectedPageId = toPageId;
          state.selectedBlockId = blockId;
          touch(state);
        });
      },

      updateBlock: (blockId, patch) => {
        set((state) => {
          const found = findBlock(state, blockId);
          if (!found) return;
          found.block.data = { ...found.block.data, ...patch } as BlockData;
          touch(state);
        });
      },

      updateBlockAccent: (blockId, accent) => {
        set((state) => {
          const found = findBlock(state, blockId);
          if (!found) return;
          found.block.accent = accent;
          touch(state);
        });
      },

      deleteBlock: (blockId) => {
        pushHistory();
        set((state) => {
          const found = findBlock(state, blockId);
          if (!found) return;
          found.page.blocks = found.page.blocks.filter((b) => b.id !== blockId);
          if (state.selectedBlockId === blockId) state.selectedBlockId = null;
          touch(state);
        });
      },

      duplicateBlock: (blockId) => {
        pushHistory();
        set((state) => {
          const found = findBlock(state, blockId);
          if (!found) return;
          const copy = clone(found.block);
          copy.id = uid();
          const layout = layoutById(found.page.layoutId);
          const free = layout.slots.find((s) => !found.page.blocks.some((b) => b.slotId === s.id));
          if (!free) return;
          copy.slotId = free.id;
          found.page.blocks.push(copy);
          state.selectedBlockId = copy.id;
          touch(state);
        });
      },

      addPhotos: (photos) =>
        set((state) => {
          state.library.photos.push(...photos);
        }),

      removePhoto: (id) =>
        set((state) => {
          state.library.photos = state.library.photos.filter((p) => p.id !== id);
        }),

      addStory: (story) =>
        set((state) => {
          state.library.stories.push(story);
        }),

      removeStory: (id) =>
        set((state) => {
          state.library.stories = state.library.stories.filter((s) => s.id !== id);
        }),

      addTimelineEntry: (entry) =>
        set((state) => {
          state.library.timeline.push(entry);
          state.library.timeline.sort((a, b) => Number(a.year) - Number(b.year));
        }),

      updateTimelineEntry: (id, patch) =>
        set((state) => {
          const e = state.library.timeline.find((t) => t.id === id);
          if (e) Object.assign(e, patch);
          state.library.timeline.sort((a, b) => Number(a.year) - Number(b.year));
        }),

      removeTimelineEntry: (id) =>
        set((state) => {
          state.library.timeline = state.library.timeline.filter((t) => t.id !== id);
        }),

      generateTimelinePages: () => {
        const entries = [...get().library.timeline].sort((a, b) => Number(a.year) - Number(b.year));
        if (entries.length === 0) return;
        pushHistory();
        set((state) => {
          const p = state.programmes[state.activeId];
          if (!p) return;
          const chunks: TimelineEntry[][] = [];
          for (let i = 0; i < entries.length; i += 4) chunks.push(entries.slice(i, i + 4));
          const insertAt = p.pages.findIndex((pg) => pg.id === state.selectedPageId);
          const newPages: Page[] = chunks.map((chunk) => ({
            id: uid(),
            layoutId: 'timeline',
            pageType: 'normal',
            background: '#faf6ec',
            blocks: [
              {
                id: uid(),
                type: 'timeline' as BlockType,
                slotId: 'main',
                accent: '#b8860b',
                data: {
                  title: chunk.length > 1 ? `${chunk[0].year} – ${chunk[chunk.length - 1].year}` : 'Our Story',
                  entries: clone(chunk),
                },
              },
            ],
          }));
          p.pages.splice(insertAt >= 0 ? insertAt + 1 : p.pages.length, 0, ...newPages);
          state.selectedPageId = newPages[0].id;
          state.selectedBlockId = null;
          touch(state);
        });
      },

      newProgramme: () => {
        const prog = blankProgramme();
        set((state) => {
          state.programmes[prog.id] = prog;
          state.activeId = prog.id;
          state.selectedPageId = prog.pages[0].id;
          state.selectedBlockId = null;
          state.past = [];
          state.future = [];
        });
      },

      switchProgramme: (id) =>
        set((state) => {
          if (!state.programmes[id]) return;
          state.activeId = id;
          state.selectedPageId = state.programmes[id].pages[0]?.id ?? '';
          state.selectedBlockId = null;
          state.past = [];
          state.future = [];
        }),

      deleteProgramme: (id) =>
        set((state) => {
          const ids = Object.keys(state.programmes);
          if (ids.length <= 1) return;
          delete state.programmes[id];
          if (state.activeId === id) {
            const next = Object.keys(state.programmes)[0];
            state.activeId = next;
            state.selectedPageId = state.programmes[next].pages[0]?.id ?? '';
            state.selectedBlockId = null;
          }
        }),

      duplicateProgramme: (id) => {
        const src = get().programmes[id];
        if (!src) return;
        const copy = clone(src);
        copy.id = uid();
        copy.title = `${src.title} (copy)`;
        copy.pages.forEach((pg) => {
          pg.id = uid();
          pg.blocks.forEach((b) => (b.id = uid()));
        });
        set((state) => {
          state.programmes[copy.id] = copy;
          state.activeId = copy.id;
          state.selectedPageId = copy.pages[0].id;
          state.selectedBlockId = null;
          state.past = [];
          state.future = [];
        });
      },

      loadDemo: () => {
        const prog = seedProgramme();
        set((state) => {
          state.programmes[prog.id] = prog;
          state.activeId = prog.id;
          state.library = seedLibrary();
          state.selectedPageId = prog.pages[0].id;
          state.selectedBlockId = null;
          state.past = [];
          state.future = [];
        });
      },

      undo: () => {
        const s = get();
        const prev = s.past[s.past.length - 1];
        if (!prev) return;
        const current = s.programmes[s.activeId];
        set((state) => {
          state.past.pop();
          state.future.push(clone(current));
          state.programmes[state.activeId] = clone(prev);
          if (!state.programmes[state.activeId].pages.some((p) => p.id === state.selectedPageId)) {
            state.selectedPageId = state.programmes[state.activeId].pages[0]?.id ?? '';
            state.selectedBlockId = null;
          }
        });
      },

      redo: () => {
        const s = get();
        const next = s.future[s.future.length - 1];
        if (!next) return;
        const current = s.programmes[s.activeId];
        set((state) => {
          state.future.pop();
          state.past.push(clone(current));
          state.programmes[state.activeId] = clone(next);
          if (!state.programmes[state.activeId].pages.some((p) => p.id === state.selectedPageId)) {
            state.selectedPageId = state.programmes[state.activeId].pages[0]?.id ?? '';
            state.selectedBlockId = null;
          }
        });
      },
    };
  }),
);

// ─── Auto-save (debounced, to browser storage) ───────────────────────────────

let saveTimer: ReturnType<typeof setTimeout> | null = null;
let lastSerialized = '';

useStore.subscribe((state) => {
  const payload = JSON.stringify({
    programmes: state.programmes,
    activeId: state.activeId,
    library: state.library,
  });
  if (payload === lastSerialized) return;
  lastSerialized = payload;
  useStore.setState({ saveStatus: 'saving' });
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, payload);
      useStore.setState({ saveStatus: 'saved', lastSaved: Date.now(), storageBytes: payload.length });
    } catch {
      useStore.setState({ saveStatus: 'error' });
    }
  }, 450);
});

// ─── Selectors ───────────────────────────────────────────────────────────────

export const useActiveProgramme = () => useStore((s) => s.programmes[s.activeId]);

export const useActivePage = () =>
  useStore((s) => {
    const prog = s.programmes[s.activeId];
    return prog?.pages.find((p) => p.id === s.selectedPageId) ?? prog?.pages[0];
  });

export const useSelectedBlock = () =>
  useStore((s) => {
    const prog = s.programmes[s.activeId];
    if (!prog || !s.selectedBlockId) return null;
    for (const page of prog.pages) {
      const block = page.blocks.find((b) => b.id === s.selectedBlockId);
      if (block) return { block, page };
    }
    return null;
  });

export { createBlock };
