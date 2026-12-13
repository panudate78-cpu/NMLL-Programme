import { and, asc, desc, eq, gte, inArray, like, lte } from "drizzle-orm";
import { getDb } from "@/db";
import { people, photos, stories, sponsors, timelineEvents } from "@/db/schema";
import { uploadUrl } from "@/lib/uploads";
import type { LoadedSection, ProgrammePage, Section } from "./sections";

/**
 * Resolves programme sections against the archive — the whole point of the
 * system: pages hold *references* (ids, decades, roles), and this layer turns
 * them into actual photographs, events, stories, people and sponsors at render
 * time. Screen preview and PDF export both consume this output.
 */

export interface ResolvedPhoto {
  id: number;
  src: string;
  title: string;
  caption: string;
  credit: string;
  year: number | null;
}

export interface ResolvedEvent {
  id: number;
  year: number;
  month: number | null;
  title: string;
  description: string;
}

export interface ResolvedStory {
  id: number;
  title: string;
  text: string;
  submittedBy: string;
  year: number | null;
}

export interface ResolvedPerson {
  id: number;
  name: string;
  role: string;
  years: string;
}

export interface ResolvedSponsor {
  id: number;
  businessName: string;
  contactName: string;
  logo: string;
  website: string;
  package: string;
  amount: number;
  advertReceived: boolean;
}

export interface ResolvedSection {
  sectionId: number;
  kind: Section["kind"];
  data: Section["data"];
  photos: ResolvedPhoto[];
  events: ResolvedEvent[];
  stories: ResolvedStory[];
  people: ResolvedPerson[];
  sponsors: ResolvedSponsor[];
}

export interface ResolvedPage {
  id: number;
  programmeId: number;
  position: number;
  pageType: ProgrammePage["pageType"];
  title: string;
  subtitle: string;
  generatedFrom: string;
  showPageNumber: boolean;
  sections: ResolvedSection[];
}

function toPhoto(row: (typeof photos.$inferSelect)[] | undefined): ResolvedPhoto[] {
  return (row ?? []).map((p) => ({
    id: p.id,
    src: uploadUrl(p.filepath),
    title: p.title,
    caption: p.description,
    credit: p.contributor,
    year: p.year,
  }));
}

const toEvent = (rows: (typeof timelineEvents.$inferSelect)[]): ResolvedEvent[] =>
  rows.map((e) => ({ id: e.id, year: e.year, month: e.month, title: e.title, description: e.description }));

const toStory = (rows: (typeof stories.$inferSelect)[]): ResolvedStory[] =>
  rows.map((s) => ({ id: s.id, title: s.title, text: s.storyText, submittedBy: s.submittedBy, year: s.year }));

const toPerson = (rows: (typeof people.$inferSelect)[]): ResolvedPerson[] =>
  rows.map((p) => ({ id: p.id, name: `${p.firstName} ${p.lastName}`.trim(), role: p.role, years: p.yearsInvolved }));

const toSponsor = (rows: (typeof sponsors.$inferSelect)[]): ResolvedSponsor[] =>
  rows.map((s) => ({
    id: s.id,
    businessName: s.businessName,
    contactName: s.contactName,
    logo: s.logo ? uploadUrl(s.logo) : "",
    website: s.website,
    package: s.sponsorshipPackage,
    amount: s.amount,
    advertReceived: Boolean(s.advertReceived),
  }));

async function photosByIds(ids: number[]): Promise<ResolvedPhoto[]> {
  if (!ids.length) return [];
  const db = await getDb();
  const rows = await db.select().from(photos).where(inArray(photos.id, ids));
  const order = new Map(ids.map((id, i) => [id, i]));
  return toPhoto(rows).sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
}

async function resolveSection(section: LoadedSection): Promise<ResolvedSection> {
  const db = await getDb();
  const base = {
    sectionId: section.sectionId,
    kind: section.kind,
    data: section.data,
    photos: [] as ResolvedPhoto[],
    events: [] as ResolvedEvent[],
    stories: [] as ResolvedStory[],
    people: [] as ResolvedPerson[],
    sponsors: [] as ResolvedSponsor[],
  };

  switch (section.kind) {
    case "photo": {
      const d = section.data;
      if (d.photoId) {
        const rows = await db.select().from(photos).where(eq(photos.id, d.photoId)).limit(1);
        base.photos = toPhoto(rows);
      } else if (d.src) {
        base.photos = [
          { id: 0, src: d.src, title: "", caption: d.caption ?? "", credit: d.credit ?? "", year: null },
        ];
      }
      return base;
    }
    case "photo-grid": {
      const d = section.data;
      let rows: (typeof photos.$inferSelect)[] = [];
      if (d.source === "manual") {
        base.photos = await photosByIds(d.photoIds);
        return base;
      }
      if (d.source === "decade" && d.decade) {
        rows = await db
          .select()
          .from(photos)
          .where(eq(photos.decade, d.decade))
          .orderBy(desc(photos.featured), desc(photos.year));
      } else if (d.source === "tag" && d.tag) {
        rows = await db.select().from(photos).where(like(photos.tags, `%${d.tag}%`));
      } else {
        rows = await db
          .select()
          .from(photos)
          .where(eq(photos.includeInProgramme, true))
          .orderBy(desc(photos.featured), desc(photos.createdAt));
      }
      base.photos = toPhoto(rows.slice(0, d.limit ?? 12));
      return base;
    }
    case "timeline": {
      const d = section.data;
      if (d.source === "manual") {
        const rows = await db.select().from(timelineEvents).where(inArray(timelineEvents.id, d.eventIds));
        const order = new Map(d.eventIds.map((id, i) => [id, i]));
        base.events = toEvent(rows).sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
        return base;
      }
      const rows = await db
        .select()
        .from(timelineEvents)
        .where(d.decade ? eq(timelineEvents.decade, d.decade) : undefined)
        .orderBy(asc(timelineEvents.year), asc(timelineEvents.month));
      base.events = toEvent(rows.slice(0, d.limit ?? 16));
      return base;
    }
    case "story": {
      const d = section.data;
      if (d.source === "manual") {
        const rows = await db.select().from(stories).where(inArray(stories.id, d.storyIds));
        const order = new Map(d.storyIds.map((id, i) => [id, i]));
        base.stories = toStory(rows).sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
        return base;
      }
      if (d.source === "decade" && d.decade) {
        const start = parseInt(d.decade, 10);
        const rows = await db
          .select()
          .from(stories)
          .where(and(gte(stories.year, start), lte(stories.year, start + 9)))
          .orderBy(asc(stories.year));
        base.stories = toStory(rows.slice(0, d.limit ?? 3));
        return base;
      }
      const rows = await db
        .select()
        .from(stories)
        .where(eq(stories.includeInProgramme, true))
        .orderBy(desc(stories.featured), desc(stories.year));
      base.stories = toStory(rows.slice(0, d.limit ?? 3));
      return base;
    }
    case "people-list": {
      const d = section.data;
      if (d.source === "manual") {
        const rows = await db.select().from(people).where(inArray(people.id, d.personIds));
        const order = new Map(d.personIds.map((id, i) => [id, i]));
        base.people = toPerson(rows).sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
        return base;
      }
      if (d.source === "role" && d.role) {
        const rows = await db
          .select()
          .from(people)
          .where(eq(people.role, d.role))
          .orderBy(people.lastName, people.firstName);
        base.people = toPerson(rows.slice(0, d.limit ?? 60));
        return base;
      }
      if (d.source === "decade" && d.decade) {
        const decadeYear = d.decade.slice(0, 4);
        const rows = (await db
          .select()
          .from(people)
          .orderBy(people.lastName))
          .filter((p) => p.yearsInvolved.includes(decadeYear));
        base.people = toPerson(rows.slice(0, d.limit ?? 60));
        return base;
      }
      const rows = await db.select().from(people).where(eq(people.includeInProgramme, true)).orderBy(people.lastName);
      base.people = toPerson(rows.slice(0, d.limit ?? 60));
      return base;
    }
    case "sponsor-grid":
    case "sponsor-list": {
      const d = section.data as { source: string; sponsorIds: number[]; packageFilter?: string; limit?: number };
      if (d.source === "manual" && d.sponsorIds?.length) {
        const rows = await db.select().from(sponsors).where(inArray(sponsors.id, d.sponsorIds));
        const order = new Map(d.sponsorIds.map((id, i) => [id, i]));
        base.sponsors = toSponsor(rows).sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
        return base;
      }
      let rows = await db
        .select()
        .from(sponsors)
        .where(eq(sponsors.includeInProgramme, true))
        .orderBy(sponsors.sponsorshipPackage, sponsors.businessName);
      if (!rows.length) rows = await db.select().from(sponsors).orderBy(sponsors.businessName);
      if (d.packageFilter) rows = rows.filter((s) => s.sponsorshipPackage === d.packageFilter);
      base.sponsors = toSponsor(rows.slice(0, d.limit ?? 40));
      return base;
    }
    default:
      return base;
  }
}

export async function resolvePages(pages: ProgrammePage[]): Promise<ResolvedPage[]> {
  const resolved: ResolvedPage[] = [];
  for (const p of pages) {
    const sections: ResolvedSection[] = [];
    for (const s of p.sections) {
      sections.push(await resolveSection(s));
    }
    resolved.push({ ...p, sections });
  }
  return resolved;
}
