// ─── Programme Designer · Core data model ────────────────────────────────────

export type BlockType =
  | 'text'
  | 'image'
  | 'archive'
  | 'quote'
  | 'timeline'
  | 'profile'
  | 'team'
  | 'sponsor'
  | 'crest';

export type LayoutId =
  | '1col'
  | '2col'
  | '3col'
  | 'hero'
  | 'img-left'
  | 'img-right'
  | 'gallery'
  | 'full-image'
  | 'timeline'
  | 'magazine'
  | 'cover';

export type PageType = 'normal' | 'cover' | 'back';

export type FitMode = 'cover' | 'contain' | 'fill';

// ─── Block payloads ──────────────────────────────────────────────────────────

export interface TextData {
  heading: string;
  subheading: string;
  body: string;
  align: 'left' | 'center' | 'right';
  headingSize: number; // px at full A4 size
  bodySize: number; // px at full A4 size
}

export interface ImageData {
  src: string;
  caption: string;
  fit: FitMode;
  zoom: number; // 1 – 3 (cover mode crop zoom)
  posX: number; // 0 – 100 (%)
  posY: number; // 0 – 100 (%)
}

export interface ArchiveData {
  year: string;
  title: string;
  description: string;
  image: string;
}

export interface QuoteData {
  text: string;
  attribution: string;
}

export interface TimelineEntry {
  id: string;
  year: string;
  title: string;
  description: string;
  image: string;
}

export interface TimelineData {
  title: string;
  entries: TimelineEntry[];
}

export interface ProfileData {
  photo: string;
  name: string;
  team: string;
  years: string;
  position: string;
  number: string;
  bio: string;
}

export interface TeamData {
  photo: string;
  season: string;
  manager: string;
  players: string[]; // "Name — Position" lines
}

export interface SponsorData {
  logo: string;
  name: string;
  description: string;
  tier: 'gold' | 'silver' | 'bronze' | 'partner';
}

export interface CrestData {
  variant: 'full' | 'mono' | 'light';
  showBand: boolean;
  size: number; // px at full A4 size
  name: string;
  caption: string;
}

export type BlockData =
  | TextData
  | ImageData
  | ArchiveData
  | QuoteData
  | TimelineData
  | ProfileData
  | TeamData
  | SponsorData
  | CrestData;

export interface Block {
  id: string;
  type: BlockType;
  slotId: string;
  data: BlockData;
  accent: string; // hex colour used for badges / rules
}

// ─── Page & Programme ────────────────────────────────────────────────────────

export interface Page {
  id: string;
  layoutId: LayoutId;
  pageType: PageType;
  blocks: Block[];
  background: string; // hex
}

export interface Programme {
  id: string;
  title: string;
  clubName: string;
  pages: Page[];
  createdAt: number;
  updatedAt: number;
}

// ─── Content library ─────────────────────────────────────────────────────────

export interface LibraryPhoto {
  id: string;
  src: string;
  name: string;
  builtin?: boolean;
}

export interface LibraryStory {
  id: string;
  title: string;
  body: string;
  builtin?: boolean;
}

export interface Library {
  photos: LibraryPhoto[];
  stories: LibraryStory[];
  timeline: TimelineEntry[];
}

// ─── Drag & drop payloads ────────────────────────────────────────────────────

export type DragKind =
  | 'lib-photo'
  | 'lib-story'
  | 'lib-timeline'
  | 'lib-block'
  | 'block'
  | 'page-thumb';

export interface DragPayload {
  kind: DragKind;
  id?: string; // library item id or block id or page id
  blockType?: BlockType; // for lib-block
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

export const uid = (): string =>
  Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

export const ACCENTS = [
  { name: 'Heritage Gold', hex: '#b8860b' },
  { name: 'Pitch Green', hex: '#1f6f43' },
  { name: 'Classic Navy', hex: '#1e3a5f' },
  { name: 'Crimson', hex: '#9b2226' },
  { name: 'Charcoal', hex: '#2b2b2b' },
  { name: 'Teal', hex: '#0f766e' },
];

export const PAGE_BACKGROUNDS = [
  { name: 'Paper White', hex: '#ffffff' },
  { name: 'Cream', hex: '#faf6ec' },
  { name: 'Pitch Green', hex: '#123524' },
  { name: 'Navy', hex: '#101f33' },
  { name: 'Charcoal', hex: '#1c1c1e' },
  { name: 'Gold', hex: '#c9a227' },
];

export function defaultBlockData(type: BlockType): BlockData {
  switch (type) {
    case 'text':
      return {
        heading: 'New Section',
        subheading: '',
        body: 'Write your story here. Paste text directly — paragraphs are kept automatically and the block resizes to fit the layout.',
        align: 'left',
        headingSize: 34,
        bodySize: 13,
      } satisfies TextData;
    case 'image':
      return { src: '', caption: '', fit: 'cover', zoom: 1, posX: 50, posY: 50 } satisfies ImageData;
    case 'archive':
      return { year: '1978', title: 'From the Archive', description: 'Add a description of this historical moment…', image: '' } satisfies ArchiveData;
    case 'quote':
      return { text: 'Football is a simple game played by simple people.', attribution: 'A club legend' } satisfies QuoteData;
    case 'timeline':
      return { title: 'Our Story', entries: [] } satisfies TimelineData;
    case 'profile':
      return { photo: '', name: 'Player Name', team: 'First Team', years: '1978 – 1986', position: 'Striker', number: '9', bio: 'Write a short biography…' } satisfies ProfileData;
    case 'team':
      return { photo: '', season: '1978 Season', manager: 'Manager Name', players: ['Player One — Goalkeeper', 'Player Two — Defender'] } satisfies TeamData;
    case 'sponsor':
      return { logo: '', name: 'Sponsor Name', description: 'Thank you for supporting the club.', tier: 'gold' } satisfies SponsorData;
    case 'crest':
      return {
        variant: 'full',
        showBand: true,
        size: 150,
        name: 'Club Name',
        caption: '',
      } satisfies CrestData;
  }
}

export function createBlock(type: BlockType, slotId: string, data?: Partial<BlockData>): Block {
  return {
    id: uid(),
    type,
    slotId,
    data: { ...defaultBlockData(type), ...(data ?? {}) } as BlockData,
    accent: '#b8860b',
  };
}
