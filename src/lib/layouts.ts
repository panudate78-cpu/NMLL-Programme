import type { BlockType, LayoutId } from './types';

// ─── Layout system ───────────────────────────────────────────────────────────
// Pages are A4 portrait. Each layout is a fixed CSS grid of named slots.
// Blocks snap into slots — the system sizes content to fit, so elements
// can never overlap and never overflow the page.

export interface SlotDef {
  id: string;
  label: string;
  /** preferred block types (any block can still be dropped) */
  accept: BlockType[];
  overlay?: boolean; // absolutely positioned (e.g. cover title)
}

export interface LayoutDef {
  id: LayoutId;
  name: string;
  description: string;
  gridTemplateAreas: string;
  gridTemplateColumns: string;
  gridTemplateRows: string;
  gap: string;
  slots: SlotDef[];
  /** full-bleed layouts ignore page margins */
  bleed?: boolean;
  /** overlay slots need relative positioning on the page */
  hasOverlay?: boolean;
}

const ALL: BlockType[] = ['text', 'image', 'archive', 'quote', 'timeline', 'profile', 'team', 'sponsor'];
const IMG_FIRST: BlockType[] = ['image', 'archive', 'profile', 'team', 'sponsor', 'text', 'quote', 'timeline'];
const TXT_FIRST: BlockType[] = ['text', 'archive', 'quote', 'profile', 'team', 'timeline', 'image', 'sponsor'];

export const LAYOUTS: LayoutDef[] = [
  {
    id: '1col',
    name: 'Single Column',
    description: 'One large content area — ideal for letters, stories and features.',
    gridTemplateAreas: '"main"',
    gridTemplateColumns: '1fr',
    gridTemplateRows: '1fr',
    gap: '0px',
    slots: [{ id: 'main', label: 'Main content', accept: TXT_FIRST }],
  },
  {
    id: '2col',
    name: 'Two Column',
    description: 'Two equal columns for side-by-side stories, profiles or photos.',
    gridTemplateAreas: '"a b"',
    gridTemplateColumns: '1fr 1fr',
    gridTemplateRows: '1fr',
    gap: '22px',
    slots: [
      { id: 'a', label: 'Left column', accept: TXT_FIRST },
      { id: 'b', label: 'Right column', accept: TXT_FIRST },
    ],
  },
  {
    id: '3col',
    name: 'Three Column',
    description: 'Three narrow columns — great for sponsor grids and listings.',
    gridTemplateAreas: '"a b c"',
    gridTemplateColumns: '1fr 1fr 1fr',
    gridTemplateRows: '1fr',
    gap: '18px',
    slots: [
      { id: 'a', label: 'Column 1', accept: ALL },
      { id: 'b', label: 'Column 2', accept: ALL },
      { id: 'c', label: 'Column 3', accept: ALL },
    ],
  },
  {
    id: 'hero',
    name: 'Hero + Text',
    description: 'A large hero image on top with text flowing underneath.',
    gridTemplateAreas: '"hero" "text"',
    gridTemplateColumns: '1fr',
    gridTemplateRows: '46% 1fr',
    gap: '22px',
    slots: [
      { id: 'hero', label: 'Hero image', accept: IMG_FIRST },
      { id: 'text', label: 'Text below', accept: TXT_FIRST },
    ],
  },
  {
    id: 'img-left',
    name: 'Image Left',
    description: 'Photo on the left, story on the right.',
    gridTemplateAreas: '"img text"',
    gridTemplateColumns: '42% 1fr',
    gridTemplateRows: '1fr',
    gap: '22px',
    slots: [
      { id: 'img', label: 'Image', accept: IMG_FIRST },
      { id: 'text', label: 'Text', accept: TXT_FIRST },
    ],
  },
  {
    id: 'img-right',
    name: 'Image Right',
    description: 'Story on the left, photo on the right.',
    gridTemplateAreas: '"text img"',
    gridTemplateColumns: '1fr 42%',
    gridTemplateRows: '1fr',
    gap: '22px',
    slots: [
      { id: 'text', label: 'Text', accept: TXT_FIRST },
      { id: 'img', label: 'Image', accept: IMG_FIRST },
    ],
  },
  {
    id: 'gallery',
    name: 'Gallery 2×2',
    description: 'Four photos in a grid with captions — perfect for photo spreads.',
    gridTemplateAreas: '"a b" "c d"',
    gridTemplateColumns: '1fr 1fr',
    gridTemplateRows: '1fr 1fr',
    gap: '16px',
    slots: [
      { id: 'a', label: 'Photo 1', accept: IMG_FIRST },
      { id: 'b', label: 'Photo 2', accept: IMG_FIRST },
      { id: 'c', label: 'Photo 3', accept: IMG_FIRST },
      { id: 'd', label: 'Photo 4', accept: IMG_FIRST },
    ],
  },
  {
    id: 'full-image',
    name: 'Full Page Image',
    description: 'Edge-to-edge photograph. Use for dramatic photo pages.',
    gridTemplateAreas: '"main"',
    gridTemplateColumns: '1fr',
    gridTemplateRows: '1fr',
    gap: '0px',
    bleed: true,
    slots: [{ id: 'main', label: 'Full page photo', accept: IMG_FIRST }],
  },
  {
    id: 'timeline',
    name: 'Timeline',
    description: 'A vertical timeline of club history — year by year.',
    gridTemplateAreas: '"main"',
    gridTemplateColumns: '1fr',
    gridTemplateRows: '1fr',
    gap: '0px',
    slots: [{ id: 'main', label: 'Timeline', accept: ['timeline', 'archive', 'text', 'image', 'quote'] }],
  },
  {
    id: 'magazine',
    name: 'Magazine Feature',
    description: 'Headline across the top, image and text columns below.',
    gridTemplateAreas: '"title title" "img text"',
    gridTemplateColumns: '44% 1fr',
    gridTemplateRows: 'auto 1fr',
    gap: '20px',
    slots: [
      { id: 'title', label: 'Headline', accept: ['text', 'quote'] },
      { id: 'img', label: 'Feature image', accept: IMG_FIRST },
      { id: 'text', label: 'Feature text', accept: TXT_FIRST },
    ],
  },
  {
    id: 'cover',
    name: 'Cover',
    description: 'Full-bleed cover photo with a title panel overlaid at the bottom.',
    gridTemplateAreas: '"bg"',
    gridTemplateColumns: '1fr',
    gridTemplateRows: '1fr',
    gap: '0px',
    bleed: true,
    hasOverlay: true,
    slots: [
      { id: 'bg', label: 'Cover photo', accept: IMG_FIRST },
      { id: 'crest', label: 'Club crest', accept: ['crest', 'image', 'sponsor'], overlay: true },
      { id: 'title', label: 'Cover title', accept: ['text', 'quote'], overlay: true },
    ],
  },
];

export const layoutById = (id: LayoutId): LayoutDef =>
  LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];

export const slotById = (layout: LayoutDef, slotId: string): SlotDef | undefined =>
  layout.slots.find((s) => s.id === slotId);
