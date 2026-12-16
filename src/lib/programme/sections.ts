/**
 * Programme Builder — smart content blocks.
 *
 * Not a blank canvas: every block is a *content block* that either carries
 * free text the administrator wrote, or is populated straight from the archive
 * (timeline events, photos, stories, sponsors, people). Blocks are stored as
 * `{ kind, data }` in the DB and rendered for screen and PDF from the same
 * definition.
 */

export type SectionKind =
  | "text" // rich-ish text block
  | "quote" // pull quote
  | "photo" // single hero photograph
  | "photo-grid" // gallery page
  | "timeline" // chronology from archive
  | "decade-intro" // opening spread for a decade
  | "story" // memories / historical stories
  | "people-list" // contributors / volunteers / team sheets
  | "sponsor-grid" // sponsor adverts
  | "sponsor-list" // thank-you list of sponsors
  | "advert-slot" // reserved, fixed-size advert space
  | "stats" // anniversary numbers strip
  | "crest" // club crest
  | "divider" // decorative rule / section break
  | "toc"; // table of contents

export interface TextSection {
  kind: "text";
  data: {
    heading: string;
    subheading?: string;
    body: string; // Newlines are preserved; **bold**, *italic*, and ***bold italic*** are supported.
    align?: "left" | "center";
    bodyFontSize?: number; // points, 8–16
    headingFontSize?: number; // points, 16–32
    fontFamily?: "sans" | "serif";
    lineSpacing?: "compact" | "normal" | "relaxed";
    dropCap?: boolean;
  };
}

export interface QuoteSection {
  kind: "quote";
  data: { text: string; attribution: string };
}

export interface PhotoSection {
  kind: "photo";
  data: {
    photoId: number | null; // archive photo id, or null → use src
    src?: string; // manual override / generated placeholder
    caption?: string;
    credit?: string;
    fit?: "cover" | "contain";
    height?: number; // mm
    fullBleed?: boolean; // use the image as edge-to-edge cover artwork
  };
}

export interface PhotoGridSection {
  kind: "photo-grid";
  data: {
    source: "manual" | "decade" | "tag" | "programme-assets" | "query";
    photoIds: number[];
    decade?: string;
    tag?: string;
    limit?: number;
    caption?: string;
  };
}

export interface TimelineSection {
  kind: "timeline";
  data: {
    source: "decade" | "manual";
    decade?: string;
    eventIds: number[];
    limit?: number;
    showDescriptions?: boolean;
  };
}

export interface DecadeIntroSection {
  kind: "decade-intro";
  data: { decade: string; headline: string; blurb: string };
}

export interface StorySection {
  kind: "story";
  data: {
    source: "programme-assets" | "decade" | "manual";
    storyIds: number[];
    decade?: string;
    limit?: number;
  };
}

export interface PeopleListSection {
  kind: "people-list";
  data: {
    source: "role" | "decade" | "programme-assets" | "manual";
    role?: string;
    decade?: string;
    personIds: number[];
    limit?: number;
    heading: string;
    columns?: 1 | 2 | 3;
    showYears?: boolean;
  };
}

export interface SponsorGridSection {
  kind: "sponsor-grid";
  data: {
    source: "programme-assets" | "package" | "manual";
    sponsorIds: number[];
    packageFilter?: string;
    heading?: string;
    limit?: number;
  };
}

export interface SponsorListSection {
  kind: "sponsor-list";
  data: { sponsorIds: number[]; source: "programme-assets" | "all" | "manual"; heading?: string };
}

export type AdvertSlotSize = "eighth" | "quarter" | "half" | "full" | "inside-cover" | "back-cover";

/** Advert spaces are fractions of the A4 page's printable content area. */
export const ADVERT_SLOT_SIZES: Record<AdvertSlotSize, { label: string; price: number; widthFraction: number; aspectRatio: number }> = {
  eighth: { label: "Eighth-page advert", price: 30, widthFraction: 0.5, aspectRatio: 105 / 74.25 },
  quarter: { label: "Quarter-page advert", price: 55, widthFraction: 0.5, aspectRatio: 105 / 148.5 },
  half: { label: "Half-page advert", price: 90, widthFraction: 1, aspectRatio: 210 / 148.5 },
  full: { label: "Full-page advert", price: 150, widthFraction: 1, aspectRatio: 210 / 297 },
  "inside-cover": { label: "Inside cover advert", price: 200, widthFraction: 1, aspectRatio: 210 / 297 },
  "back-cover": { label: "Outside back cover advert", price: 250, widthFraction: 1, aspectRatio: 210 / 297 },
};

export interface AdvertSlotSection {
  kind: "advert-slot";
  data: { size: AdvertSlotSize; advertiser?: string };
}

export interface StatsSection {
  kind: "stats";
  data: { items: { value: string; label: string }[] };
}

export interface CrestSection {
  kind: "crest";
  data: { size: number; caption?: string; variant?: "ink" | "gold" };
}

export interface DividerSection {
  kind: "divider";
  data: { style?: "rule" | "ornament" | "band" };
}

export interface TocEntry {
  title: string;
  pageNumber: number;
}

export interface TocSection {
  kind: "toc";
  data: { heading?: string; items?: TocEntry[] };
}

export type Section =
  | TextSection
  | QuoteSection
  | PhotoSection
  | PhotoGridSection
  | TimelineSection
  | DecadeIntroSection
  | StorySection
  | PeopleListSection
  | SponsorGridSection
  | SponsorListSection
  | AdvertSlotSection
  | StatsSection
  | CrestSection
  | DividerSection
  | TocSection;

// ─── Page types ─────────────────────────────────────────────────────────────

export type PageType =
  | "cover"
  | "welcome"
  | "timeline"
  | "decade"
  | "historical-feature"
  | "team"
  | "sponsor"
  | "volunteer"
  | "gallery"
  | "memories"
  | "contributors"
  | "contents"
  | "feature" // generic
  | "back-cover";

export interface PageTypeMeta {
  type: PageType;
  label: string;
  description: string;
  sections: SectionKind[];
}

export const PAGE_TYPES: PageTypeMeta[] = [
  { type: "cover", label: "Cover", description: "Front cover with title, crest and hero image", sections: ["photo", "text", "crest"] },
  { type: "contents", label: "Contents", description: "Table of contents", sections: ["toc"] },
  { type: "welcome", label: "Welcome", description: "Foreword from the chair or president", sections: ["text", "photo", "quote"] },
  { type: "timeline", label: "Timeline", description: "Chronology of key moments", sections: ["timeline", "text"] },
  { type: "decade", label: "Decade", description: "Full spread for 1970s, 1980s…", sections: ["decade-intro", "photo-grid", "timeline", "story", "text"] },
  { type: "historical-feature", label: "Historical Feature", description: "Deep dive on one story or photograph", sections: ["text", "photo", "quote"] },
  { type: "team", label: "Team Page", description: "Squad, managers and season", sections: ["people-list", "photo", "text"] },
  { type: "sponsor", label: "Sponsor Page", description: "Advert spaces and sponsor thank-yous", sections: ["advert-slot", "sponsor-grid", "sponsor-list", "text"] },
  { type: "volunteer", label: "Volunteer Page", description: "Volunteers and helpers", sections: ["people-list", "text"] },
  { type: "gallery", label: "Gallery Page", description: "Grid of photographs", sections: ["photo-grid", "text"] },
  { type: "memories", label: "Memories Page", description: "Submitted memories and stories", sections: ["story", "text"] },
  { type: "contributors", label: "Contributors Page", description: "Thanks to everyone who contributed", sections: ["people-list", "text"] },
  { type: "feature", label: "Feature", description: "Free-form feature page", sections: ["text", "photo", "quote"] },
  { type: "back-cover", label: "Back Cover", description: "Back cover, including premium advert space", sections: ["advert-slot", "text", "crest"] },
];

export const pageTypeMeta = (type: PageType): PageTypeMeta =>
  PAGE_TYPES.find((p) => p.type === type) ?? PAGE_TYPES.find((p) => p.type === "feature")!;

export const SECTION_LABELS: Record<SectionKind, string> = {
  text: "Text block",
  quote: "Pull quote",
  photo: "Photograph",
  "photo-grid": "Photo gallery",
  timeline: "Timeline",
  "decade-intro": "Decade opener",
  story: "Memories",
  "people-list": "People list",
  "sponsor-grid": "Sponsor adverts",
  "sponsor-list": "Sponsor thank-yous",
  "advert-slot": "Advert space",
  stats: "Statistics strip",
  crest: "Club crest",
  divider: "Divider",
  toc: "Table of contents",
};

// ─── Defaults ───────────────────────────────────────────────────────────────

export function defaultSection(kind: SectionKind): Section {
  switch (kind) {
    case "text":
      return { kind: "text", data: { heading: "New section", body: "Write the story here…", align: "left", dropCap: false } };
    case "quote":
      return { kind: "quote", data: { text: "Add a memorable quote.", attribution: "— Name" } };
    case "photo":
      return { kind: "photo", data: { photoId: null, caption: "", credit: "", fit: "cover", height: 90 } };
    case "photo-grid":
      return { kind: "photo-grid", data: { source: "programme-assets", photoIds: [], limit: 8 } };
    case "timeline":
      return { kind: "timeline", data: { source: "decade", decade: "1970s", eventIds: [], limit: 12, showDescriptions: true } };
    case "decade-intro":
      return { kind: "decade-intro", data: { decade: "1970s", headline: "The beginning", blurb: "How it all started…" } };
    case "story":
      return { kind: "story", data: { source: "programme-assets", storyIds: [], limit: 4 } };
    case "people-list":
      return { kind: "people-list", data: { source: "role", role: "Player", personIds: [], heading: "Players", columns: 3, showYears: true } };
    case "sponsor-grid":
      return { kind: "sponsor-grid", data: { source: "programme-assets", sponsorIds: [], heading: "Our Sponsors" } };
    case "sponsor-list":
      return { kind: "sponsor-list", data: { sponsorIds: [], source: "programme-assets", heading: "With thanks to" } };
    case "advert-slot":
      return { kind: "advert-slot", data: { size: "eighth", advertiser: "" } };
    case "stats":
      return { kind: "stats", data: { items: [{ value: "50", label: "Years" }, { value: "1978", label: "Founded" }] } };
    case "crest":
      return { kind: "crest", data: { size: 40, caption: "", variant: "ink" } };
    case "divider":
      return { kind: "divider", data: { style: "ornament" } };
    case "toc":
      return { kind: "toc", data: { heading: "Contents" } };
  }
}

/** A section as loaded from the database — carries its row id for editing. */
export type LoadedSection = Section & { sectionId: number };

export interface ProgrammePage {
  id: number;
  programmeId: number;
  position: number;
  pageType: PageType;
  title: string;
  subtitle: string;
  generatedFrom: string;
  showPageNumber: boolean;
  sections: LoadedSection[];
}
