import { and, asc, desc, eq, gte, lte, sql } from "drizzle-orm";
import { getDb } from "@/db";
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

async function hasPage(programmeId: number, generatedFrom: string): Promise<boolean> {
  const pages = await getPages(programmeId);
  return pages.some((p) => p.generatedFrom === generatedFrom);
}

async function createPage(
  programmeId: number,
  pageType: PageType,
  title: string,
  generatedFrom: string,
  sections: Section[],
  subtitle = "",
): Promise<void> {
  const page = await addPage({ programmeId, pageType, title, subtitle, generatedFrom });
  for (const [i, s] of sections.entries()) {
    await addSection(page.id, s, i);
  }
}

export async function runGeneration(programmeId: number, req: GenerateRequest): Promise<GenerateResult> {
  const db = await getDb();
  const result: GenerateResult = { created: 0, skipped: 0, messages: [] };

  switch (req.kind) {
    case "decade": {
      await generateDecade(programmeId, req.decade, result);
      break;
    }
    case "gallery": {
      await generateGallery(programmeId, req.decade, result);
      break;
    }
    case "sponsors": {
      await generateSponsors(programmeId, result);
      break;
    }
    case "timeline": {
      await generateTimeline(programmeId, result);
      break;
    }
    case "memories": {
      await generateMemories(programmeId, result);
      break;
    }
    case "contributors": {
      await generateByRole(programmeId, "contributors", result);
      break;
    }
    case "volunteers": {
      await generateByRole(programmeId, "volunteers", result);
      break;
    }
    case "cover": {
      await generateCover(programmeId, result);
      break;
    }
    case "full": {
      await generateFull(programmeId, result);
      break;
    }
  }

  if (result.created > 0) await touchProgramme(programmeId);
  await logActivity("generated", "programme", programmeId, `${result.created} page(s) generated`);
  return result;
}

// ─── Decade ─────────────────────────────────────────────────────────────────

async function generateDecade(programmeId: number, decade: string, result: GenerateResult): Promise<void> {
  const db = await getDb();
  if (!isDecade(decade)) {
    result.messages.push(`"${decade}" is not a decade (use e.g. 1970s).`);
    return;
  }
  if (await hasPage(programmeId, `decade:${decade}`)) {
    result.skipped++;
    result.messages.push(`${decade} section already exists.`);
    return;
  }

  const start = decadeStart(decade);
  const end = start + 9;

  const events = await db
    .select()
    .from(timelineEvents)
    .where(eq(timelineEvents.decade, decade))
    .orderBy(asc(timelineEvents.year), asc(timelineEvents.month));

  const photosOfDecade = await db
    .select()
    .from(photos)
    .where(eq(photos.decade, decade))
    .orderBy(desc(photos.featured), desc(photos.year));

  const decadeStories = await db
    .select()
    .from(stories)
    .where(and(gte(stories.year, start), lte(stories.year, end)))
    .orderBy(asc(stories.year));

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

  await createPage(programmeId, "decade", `The ${decade}`, `decade:${decade}`, sections, decade);
  result.created++;
  result.messages.push(`${decade} section created.`);

  if (photosOfDecade.length) await generateGallery(programmeId, decade, result);
}

async function generateGallery(programmeId: number, decade: string | undefined, result: GenerateResult): Promise<void> {
  const db = await getDb();
  const marker = decade ? `gallery:${decade}` : "gallery:assets";
  if (await hasPage(programmeId, marker)) {
    result.skipped++;
    result.messages.push(`Gallery page${decade ? ` for ${decade}` : ""} already exists.`);
    return;
  }

  let photoRows: (typeof photos.$inferSelect)[] = [];
  if (decade && isDecade(decade)) {
    photoRows = await db
      .select()
      .from(photos)
      .where(eq(photos.decade, decade))
      .orderBy(desc(photos.featured), desc(photos.year));
  } else {
    photoRows = await db
      .select()
      .from(photos)
      .where(eq(photos.includeInProgramme, true))
      .orderBy(desc(photos.featured), desc(photos.year));
    if (!photoRows.length) {
      photoRows = await db.select().from(photos).orderBy(desc(photos.createdAt)).limit(12);
    }
  }

  if (!photoRows.length) {
    result.messages.push("No photographs available for a gallery page.");
    return;
  }

  const pagesOfPhotos = chunk(photoRows, 12);
  for (const [i, group] of pagesOfPhotos.slice(0, 4).entries()) {
    await createPage(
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
  }
  result.messages.push(`Gallery created from ${photoRows.length} photographs.`);
}

// ─── Sponsors ───────────────────────────────────────────────────────────────

async function generateSponsors(programmeId: number, result: GenerateResult): Promise<void> {
  const db = await getDb();
  if (await hasPage(programmeId, "sponsors")) {
    result.skipped++;
    result.messages.push("Sponsor section already exists.");
    return;
  }

  let rows = await db
    .select()
    .from(sponsors)
    .where(eq(sponsors.includeInProgramme, true))
    .orderBy(sponsors.sponsorshipPackage, sponsors.businessName);
  if (!rows.length) rows = await db.select().from(sponsors).orderBy(sponsors.sponsorshipPackage, sponsors.businessName);

  if (!rows.length) {
    result.messages.push("No sponsors in the archive yet.");
    return;
  }

  const groups = chunk(rows, 6);
  for (const [i, group] of groups.entries()) {
    await createPage(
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
  }

  if (rows.length > 6) {
    await createPage(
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

async function generateTimeline(programmeId: number, result: GenerateResult): Promise<void> {
  const db = await getDb();
  if (await hasPage(programmeId, "timeline")) {
    result.skipped++;
    result.messages.push("Timeline already exists.");
    return;
  }

  let rows = await db
    .select()
    .from(timelineEvents)
    .where(eq(timelineEvents.includeInProgramme, true))
    .orderBy(asc(timelineEvents.year), asc(timelineEvents.month));
  if (!rows.length)
    rows = await db
      .select()
      .from(timelineEvents)
      .orderBy(asc(timelineEvents.year), asc(timelineEvents.month));

  if (!rows.length) {
    result.messages.push("No timeline events in the archive yet.");
    return;
  }

  for (const [i, group] of chunk(rows, 14).entries()) {
    await createPage(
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
  }
  result.messages.push(`Timeline created from ${rows.length} events.`);
}

// ─── Memories ───────────────────────────────────────────────────────────────

async function generateMemories(programmeId: number, result: GenerateResult): Promise<void> {
  const db = await getDb();
  if (await hasPage(programmeId, "memories")) {
    result.skipped++;
    result.messages.push("Memories section already exists.");
    return;
  }

  let rows = await db
    .select()
    .from(stories)
    .where(eq(stories.includeInProgramme, true))
    .orderBy(desc(stories.featured), desc(stories.year));
  if (!rows.length) rows = await db.select().from(stories).orderBy(desc(stories.createdAt));

  if (!rows.length) {
    result.messages.push("No stories collected yet.");
    return;
  }

  for (const [i, group] of chunk(rows, 3).entries()) {
    await createPage(
      programmeId,
      "memories",
      i === 0 ? "Memories" : `Memories (${i + 1})`,
      i === 0 ? "memories" : `memories:${i}`,
      [{ kind: "story", data: { source: "manual", storyIds: group.map((s) => s.id), limit: 3 } }],
    );
    result.created++;
  }
  result.messages.push(`Memories section created from ${rows.length} stories.`);
}

// ─── People ─────────────────────────────────────────────────────────────────

async function generateByRole(
  programmeId: number,
  kind: "contributors" | "volunteers",
  result: GenerateResult,
): Promise<void> {
  const db = await getDb();
  const marker = kind;
  if (await hasPage(programmeId, marker)) {
    result.skipped++;
    result.messages.push(`${kind} page already exists.`);
    return;
  }

  const wantedRoles = kind === "volunteers" ? ["Volunteer", "Committee Member"] : null;

  let rows = await db.select().from(people).orderBy(people.lastName, people.firstName);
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

  await createPage(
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

async function generateCover(programmeId: number, result: GenerateResult): Promise<void> {
  const db = await getDb();
  if (await hasPage(programmeId, "cover")) {
    result.skipped++;
    result.messages.push("Cover already exists.");
    return;
  }
  const heroRows = await db
    .select()
    .from(photos)
    .where(eq(photos.includeInProgramme, true))
    .orderBy(desc(photos.featured), desc(photos.createdAt))
    .limit(1);
  const hero =
    heroRows[0] ??
    (await db.select().from(photos).orderBy(desc(photos.createdAt)).limit(1))[0];

  await createPage(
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

async function generateFull(programmeId: number, result: GenerateResult): Promise<void> {
  const db = await getDb();
  await generateCover(programmeId, result);

  if (!(await hasPage(programmeId, "welcome"))) {
    await createPage(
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

  await generateTimeline(programmeId, result);

  const decadeRows = await db
    .select({ decade: timelineEvents.decade, n: sql<number>`count(*)::int` })
    .from(timelineEvents)
    .groupBy(timelineEvents.decade);
  const decadesWithContent = decadeRows.map((r) => r.decade).filter(isDecade).sort();

  const photoDecadeRows = await db
    .select({ decade: photos.decade, n: sql<number>`count(*)::int` })
    .from(photos)
    .groupBy(photos.decade);
  const photoDecades = photoDecadeRows.map((r) => r.decade).filter(isDecade);

  for (const decade of Array.from(new Set([...decadesWithContent, ...photoDecades])).sort()) {
    await generateDecade(programmeId, decade, result);
  }

  generateSponsors(programmeId, result);
  generateMemories(programmeId, result);
  generateByRole(programmeId, "contributors", result);

  if (!await hasPage(programmeId, "back-cover")) {
    await createPage(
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
