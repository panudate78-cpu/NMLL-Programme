import { and, asc, desc, eq, gte, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { people, photos, stories, sponsors, timelineEvents } from "@/db/schema";
import { logActivity } from "@/lib/api";
import { addPage, addSection, getPages, touchProgramme } from "./store";
import type { PageType, ProgrammePage, Section } from "./sections";

/**
 * AUTO PAGE GENERATION
 *
 * Pulls archive records for a subject (a decade, the sponsor list, the
 * timeline…) and builds draft programme pages from them. Pages reference
 * archive ids — nothing is copied — so later edits to the archive flow
 * straight into the programme.
 */

export type GenerateRequest =
  | { kind: "decade"; decade: string }
  | { kind: "sponsors" }
  | { kind: "timeline" }
  | { kind: "memories" }
  | { kind: "contributors" }
  | { kind: "volunteers" }
  | { kind: "gallery"; decade?: string }
  | { kind: "cover" }
  | { kind: "full" };

export interface GenerateResult {
  created: number;
  skipped: number;
  messages: string[];
}

const decadeStart = (decade: string) => parseInt(decade, 10);
const isDecade = (d: string) => /^\d{4}s$/.test(d);

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function hasPage(programmeId: number, generatedFrom: string): boolean {
  return getPages(programmeId).some((p) => p.generatedFrom === generatedFrom);
}

function createPage(
  programmeId: number,
  pageType: PageType,
  title: string,
  generatedFrom: string,
  sections: Section[],
  subtitle = "",
): void {
  const page = addPage({ programmeId, pageType, title, subtitle, generatedFrom });
  sections.forEach((s, i) => addSection(page.id, s, i));
}

export function runGeneration(programmeId: number, req: GenerateRequest): GenerateResult {
  const result: GenerateResult = { created: 0, skipped: 0, messages: [] };

  switch (req.kind) {
    case "decade": {
      generateDecade(programmeId, req.decade, result);
      break;
    }
    case "gallery": {
      generateGallery(programmeId, req.decade, result);
      break;
    }
    case "sponsors": {
      generateSponsors(programmeId, result);
      break;
    }
    case "timeline": {
      generateTimeline(programmeId, result);
      break;
    }
    case "memories": {
      generateMemories(programmeId, result);
      break;
    }
    case "contributors": {
      generateByRole(programmeId, "contributors", result);
      break;
    }
    case "volunteers": {
      generateByRole(programmeId, "volunteers", result);
      break;
    }
    case "cover": {
      generateCover(programmeId, result);
      break;
    }
    case "full": {
      generateFull(programmeId, result);
      break;
    }
  }

  if (result.created > 0) touchProgramme(programmeId);
  logActivity("generated", "programme", programmeId, `${result.created} page(s) generated`);
  return result;
}

// ─── Decade ─────────────────────────────────────────────────────────────────

function generateDecade(programmeId: number, decade: string, result: GenerateResult): void {
  if (!isDecade(decade)) {
    result.messages.push(`"${decade}" is not a decade (use e.g. 1970s).`);
    return;
  }
  if (hasPage(programmeId, `decade:${decade}`)) {
    result.skipped++;
    result.messages.push(`${decade} section already exists.`);
    return;
  }

  const start = decadeStart(decade);
  const end = start + 9;

  const events = db
    .select()
    .from(timelineEvents)
    .where(eq(timelineEvents.decade, decade))
    .orderBy(asc(timelineEvents.year), asc(timelineEvents.month))
    .all();

  const photosOfDecade = db
    .select()
    .from(photos)
    .where(eq(photos.decade, decade))
    .orderBy(desc(photos.featured), desc(photos.year))
    .all();

  const decadeStories = db
    .select()
    .from(stories)
    .where(and(gte(stories.year, start), lte(stories.year, end)))
    .orderBy(asc(stories.year))
    .all();

  if (!events.length && !photosOfDecade.length && !decadeStories.length) {
    result.messages.push(`No archive material found for ${decade}.`);
    return;
  }

  const blurb =
    `${photosOfDecade.length} photograph${photosOfDecade.length === 1 ? "" : "s"}, ` +
    `${events.length} recorded moment${events.length === 1 ? "" : "s"} and ` +
    `${decadeStories.length} memor${decadeStories.length === 1 ? "y" : "ies"} from the ${decade}.`;

  const sections: Section[] = [
    { kind: "decade-intro", data: { decade, headline: `The ${decade}`, blurb } },
  ];
  if (events.length)
    sections.push({
      kind: "timeline",
      data: { source: "decade", decade, eventIds: events.map((e) => e.id), limit: 16, showDescriptions: true },
    });
  if (decadeStories.length)
    sections.push({
      kind: "story",
      data: { source: "decade", decade, storyIds: decadeStories.map((s) => s.id), limit: 3 },
    });

  createPage(programmeId, "decade", `The ${decade}`, `decade:${decade}`, sections, decade);
  result.created++;
  result.messages.push(`${decade} section created.`);

  if (photosOfDecade.length) generateGallery(programmeId, decade, result);
}

function generateGallery(programmeId: number, decade: string | undefined, result: GenerateResult): void {
  const marker = decade ? `gallery:${decade}` : "gallery:assets";
  if (hasPage(programmeId, marker)) {
    result.skipped++;
    result.messages.push(`Gallery page${decade ? ` for ${decade}` : ""} already exists.`);
    return;
  }

  let photoRows: (typeof photos.$inferSelect)[] = [];
  if (decade && isDecade(decade)) {
    photoRows = db
      .select()
      .from(photos)
      .where(eq(photos.decade, decade))
      .orderBy(desc(photos.featured), desc(photos.year))
      .all();
  } else {
    photoRows = db
      .select()
      .from(photos)
      .where(eq(photos.includeInProgramme, true))
      .orderBy(desc(photos.featured), desc(photos.year))
      .all();
    if (!photoRows.length) {
      photoRows = db.select().from(photos).orderBy(desc(photos.createdAt)).limit(12).all();
    }
  }

  if (!photoRows.length) {
    result.messages.push("No photographs available for a gallery page.");
    return;
  }

  const pagesOfPhotos = chunk(photoRows, 12);
  pagesOfPhotos.slice(0, 4).forEach((group, i) => {
    createPage(
      programmeId,
      "gallery",
      decade ? `${decade} in photographs` : "Photograph gallery",
      i === 0 ? marker : `${marker}:${i}`,
      [
        {
          kind: "photo-grid",
          data: { source: "manual", photoIds: group.map((p) => p.id), limit: 12 },
        },
      ],
      decade ?? "",
    );
    result.created++;
  });
  result.messages.push(`Gallery created from ${photoRows.length} photographs.`);
}

// ─── Sponsors ───────────────────────────────────────────────────────────────

function generateSponsors(programmeId: number, result: GenerateResult): void {
  if (hasPage(programmeId, "sponsors")) {
    result.skipped++;
    result.messages.push("Sponsor section already exists.");
    return;
  }

  let rows = db
    .select()
    .from(sponsors)
    .where(eq(sponsors.includeInProgramme, true))
    .orderBy(sponsors.sponsorshipPackage, sponsors.businessName)
    .all();
  if (!rows.length) rows = db.select().from(sponsors).orderBy(sponsors.sponsorshipPackage, sponsors.businessName).all();

  if (!rows.length) {
    result.messages.push("No sponsors in the archive yet.");
    return;
  }

  const groups = chunk(rows, 6);
  groups.forEach((group, i) => {
    createPage(
      programmeId,
      "sponsor",
      i === 0 ? "Our Sponsors" : `Our Sponsors (${i + 1})`,
      i === 0 ? "sponsors" : `sponsors:${i}`,
      [
        {
          kind: "sponsor-grid",
          data: { source: "manual", sponsorIds: group.map((s) => s.id), heading: "Our Sponsors" },
        },
      ],
    );
    result.created++;
  });

  if (rows.length > 6) {
    createPage(
      programmeId,
      "sponsor",
      "With Thanks",
      "sponsors:thanks",
      [
        {
          kind: "sponsor-list",
          data: { source: "manual", sponsorIds: rows.map((s) => s.id), heading: "With thanks to all our sponsors" },
        },
      ],
    );
    result.created++;
  }

  result.messages.push(`Sponsor section created from ${rows.length} sponsors.`);
}

// ─── Timeline ───────────────────────────────────────────────────────────────

function generateTimeline(programmeId: number, result: GenerateResult): void {
  if (hasPage(programmeId, "timeline")) {
    result.skipped++;
    result.messages.push("Timeline already exists.");
    return;
  }

  let rows = db
    .select()
    .from(timelineEvents)
    .where(eq(timelineEvents.includeInProgramme, true))
    .orderBy(asc(timelineEvents.year), asc(timelineEvents.month))
    .all();
  if (!rows.length)
    rows = db
      .select()
      .from(timelineEvents)
      .orderBy(asc(timelineEvents.year), asc(timelineEvents.month))
      .all();

  if (!rows.length) {
    result.messages.push("No timeline events in the archive yet.");
    return;
  }

  chunk(rows, 14).forEach((group, i) => {
    createPage(
      programmeId,
      "timeline",
      i === 0 ? "Our History" : `Our History (${i + 1})`,
      i === 0 ? "timeline" : `timeline:${i}`,
      [
        {
          kind: "timeline",
          data: { source: "manual", eventIds: group.map((e) => e.id), limit: 14, showDescriptions: true },
        },
      ],
    );
    result.created++;
  });
  result.messages.push(`Timeline created from ${rows.length} events.`);
}

// ─── Memories ───────────────────────────────────────────────────────────────

function generateMemories(programmeId: number, result: GenerateResult): void {
  if (hasPage(programmeId, "memories")) {
    result.skipped++;
    result.messages.push("Memories section already exists.");
    return;
  }

  let rows = db
    .select()
    .from(stories)
    .where(eq(stories.includeInProgramme, true))
    .orderBy(desc(stories.featured), desc(stories.year))
    .all();
  if (!rows.length) rows = db.select().from(stories).orderBy(desc(stories.createdAt)).all();

  if (!rows.length) {
    result.messages.push("No stories collected yet.");
    return;
  }

  chunk(rows, 3).forEach((group, i) => {
    createPage(
      programmeId,
      "memories",
      i === 0 ? "Memories" : `Memories (${i + 1})`,
      i === 0 ? "memories" : `memories:${i}`,
      [{ kind: "story", data: { source: "manual", storyIds: group.map((s) => s.id), limit: 3 } }],
    );
    result.created++;
  });
  result.messages.push(`Memories section created from ${rows.length} stories.`);
}

// ─── People ─────────────────────────────────────────────────────────────────

function generateByRole(programmeId: number, kind: "contributors" | "volunteers", result: GenerateResult): void {
  const marker = kind;
  if (hasPage(programmeId, marker)) {
    result.skipped++;
    result.messages.push(`${kind} page already exists.`);
    return;
  }

  const wantedRoles = kind === "volunteers" ? ["Volunteer", "Committee Member"] : null;

  let rows = db.select().from(people).orderBy(people.lastName, people.firstName).all();
  if (kind === "contributors") {
    const flagged = rows.filter((p) => p.includeInProgramme);
    if (flagged.length) rows = flagged;
  } else if (wantedRoles) {
    rows = rows.filter((p) => wantedRoles.includes(p.role));
  }

  if (!rows.length) {
    result.messages.push(`No ${kind} in the archive yet.`);
    return;
  }

  createPage(
    programmeId,
    kind === "volunteers" ? "volunteer" : "contributors",
    kind === "volunteers" ? "Our Volunteers" : "Contributors",
    marker,
    [
      {
        kind: "people-list",
        data: {
          source: "manual",
          personIds: rows.map((p) => p.id),
          heading: kind === "volunteers" ? "Thank you to our volunteers" : "With thanks to our contributors",
          columns: 3,
          showYears: true,
        },
      },
    ],
  );
  result.created++;
  result.messages.push(`${rows.length} ${kind} added to a new page.`);
}

// ─── Cover ──────────────────────────────────────────────────────────────────

function generateCover(programmeId: number, result: GenerateResult): void {
  if (hasPage(programmeId, "cover")) {
    result.skipped++;
    result.messages.push("Cover already exists.");
    return;
  }
  const hero =
    db
      .select()
      .from(photos)
      .where(eq(photos.includeInProgramme, true))
      .orderBy(desc(photos.featured), desc(photos.createdAt))
      .limit(1)
      .get() ?? db.select().from(photos).orderBy(desc(photos.createdAt)).limit(1).get();

  createPage(
    programmeId,
    "cover",
    "Front Cover",
    "cover",
    [
      ...(hero
        ? [{ kind: "photo" as const, data: { photoId: hero.id, fit: "cover" as const, height: 140 } }]
        : []),
      { kind: "crest", data: { size: 34, variant: "gold" as const } },
    ],
    "",
  );
  result.created++;
  result.messages.push("Front cover created.");
}

// ─── Full programme ─────────────────────────────────────────────────────────

function generateFull(programmeId: number, result: GenerateResult): void {
  generateCover(programmeId, result);

  if (!hasPage(programmeId, "welcome")) {
    createPage(
      programmeId,
      "welcome",
      "Welcome",
      "welcome",
      [
        {
          kind: "text",
          data: {
            heading: "Welcome to our 50th Anniversary programme",
            body:
              "For fifty years New Malden Little League has been at the heart of junior football in the borough.\n\nThis programme has been assembled from our club archive — photographs, programmes and team sheets donated over two years, memories shared by former players and volunteers, and the records of everyone who made those seasons happen.\n\nEvery page that follows was generated from that archive.",
            dropCap: true,
          },
        },
      ],
    );
    result.created++;
  }

  generateTimeline(programmeId, result);

  const decadesWithContent = db
    .select({ decade: timelineEvents.decade, n: sql<number>`count(*)` })
    .from(timelineEvents)
    .groupBy(timelineEvents.decade)
    .all()
    .map((r) => r.decade)
    .filter(isDecade)
    .sort();

  const photoDecades = db
    .select({ decade: photos.decade, n: sql<number>`count(*)` })
    .from(photos)
    .groupBy(photos.decade)
    .all()
    .map((r) => r.decade)
    .filter(isDecade);

  for (const decade of Array.from(new Set([...decadesWithContent, ...photoDecades])).sort()) {
    generateDecade(programmeId, decade, result);
  }

  generateSponsors(programmeId, result);
  generateMemories(programmeId, result);
  generateByRole(programmeId, "contributors", result);

  if (!hasPage(programmeId, "back-cover")) {
    createPage(
      programmeId,
      "back-cover",
      "Back Cover",
      "back-cover",
      [
        {
          kind: "text",
          data: {
            heading: "New Malden Little League",
            body: "Celebrating 50 years of junior football.\n\nFounded 1978.",
            align: "center",
          },
        },
        { kind: "crest", data: { size: 46, variant: "ink" as const } },
      ],
    );
    result.created++;
  }
}
