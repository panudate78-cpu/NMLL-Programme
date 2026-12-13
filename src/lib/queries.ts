import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  activity,
  documents,
  people,
  photos,
  sponsors,
  stories,
  timelineEvents,
} from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";

export interface Stats {
  photos: number;
  timelineEvents: number;
  stories: number;
  documents: number;
  people: number;
  sponsors: number;
  sponsorsPaid: number;
  sponsorTotalPence: number;
  programmePages: number;
  programmeAssets: number;
  recentActivity: (typeof activity.$inferSelect)[];
}

export function getStats(): Stats {
  ensureSeeded();
  const photosCount = db.select({ n: sql<number>`count(*)` }).from(photos).all()[0]?.n ?? 0;
  const timelineCount = db.select({ n: sql<number>`count(*)` }).from(timelineEvents).all()[0]?.n ?? 0;
  const storiesCount = db.select({ n: sql<number>`count(*)` }).from(stories).all()[0]?.n ?? 0;
  const docsCount = db.select({ n: sql<number>`count(*)` }).from(documents).all()[0]?.n ?? 0;
  const peopleCount = db.select({ n: sql<number>`count(*)` }).from(people).all()[0]?.n ?? 0;
  const sponsorsAll = db
    .select({
      n: sql<number>`count(*)`,
      paid: sql<number>`sum(case when paid then 1 else 0 end)`,
      total: sql<number>`coalesce(sum(amount), 0)`,
    })
    .from(sponsors)
    .all()[0];
  const programmePages =
    db.get<{ n: number }>(sql`select count(*) as n from programme_pages`)?.n ?? 0;

  const assets =
    (db.select({ n: sql<number>`count(*)` }).from(photos).where(eq(photos.includeInProgramme, true)).all()[0]?.n ?? 0) +
    (db.select({ n: sql<number>`count(*)` }).from(stories).where(eq(stories.includeInProgramme, true)).all()[0]?.n ?? 0) +
    (db.select({ n: sql<number>`count(*)` }).from(timelineEvents).where(eq(timelineEvents.includeInProgramme, true)).all()[0]?.n ?? 0) +
    (db.select({ n: sql<number>`count(*)` }).from(sponsors).where(eq(sponsors.includeInProgramme, true)).all()[0]?.n ?? 0) +
    (db.select({ n: sql<number>`count(*)` }).from(documents).where(eq(documents.includeInProgramme, true)).all()[0]?.n ?? 0);

  const recent = db.select().from(activity).orderBy(desc(activity.createdAt)).limit(8).all();

  return {
    photos: photosCount,
    timelineEvents: timelineCount,
    stories: storiesCount,
    documents: docsCount,
    people: peopleCount,
    sponsors: sponsorsAll?.n ?? 0,
    sponsorsPaid: sponsorsAll?.paid ?? 0,
    sponsorTotalPence: sponsorsAll?.total ?? 0,
    programmePages,
    programmeAssets: assets,
    recentActivity: recent,
  };
}

// ─── Global search ──────────────────────────────────────────────────────────

export type SearchKind = "photos" | "people" | "documents" | "stories" | "sponsors" | "timeline";

export interface SearchResult {
  kind: SearchKind;
  id: number;
  title: string;
  subtitle: string;
  href: string;
}

export function searchAll(q: string): SearchResult[] {
  const term = `%${q.trim()}%`;
  if (!q.trim()) return [];
  const likeAny = (col: Parameters<typeof like>[0]) => like(col, term);

  const results: SearchResult[] = [];

  for (const r of db
    .select()
    .from(photos)
    .where(
      or(
        likeAny(photos.title),
        likeAny(photos.description),
        likeAny(photos.tags),
        likeAny(photos.people),
        likeAny(photos.contributor),
        likeAny(photos.teams),
      ),
    )
    .limit(8)
    .all()) {
    results.push({
      kind: "photos",
      id: r.id,
      title: r.title,
      subtitle: [r.year, r.contributor].filter(Boolean).join(" · "),
      href: `/archive/photos?edit=${r.id}`,
    });
  }

  for (const r of db
    .select()
    .from(people)
    .where(or(likeAny(people.firstName), likeAny(people.lastName), likeAny(people.role), likeAny(people.yearsInvolved), likeAny(people.notes)))
    .limit(8)
    .all()) {
    results.push({
      kind: "people",
      id: r.id,
      title: `${r.firstName} ${r.lastName}`.trim(),
      subtitle: `${r.role}${r.yearsInvolved ? ` · ${r.yearsInvolved}` : ""}`,
      href: `/archive/people?edit=${r.id}`,
    });
  }

  for (const r of db
    .select()
    .from(documents)
    .where(or(likeAny(documents.title), likeAny(documents.description), likeAny(documents.contributor), likeAny(documents.documentType)))
    .limit(8)
    .all()) {
    results.push({
      kind: "documents",
      id: r.id,
      title: r.title,
      subtitle: [r.year, r.documentType].filter(Boolean).join(" · "),
      href: `/archive/documents?edit=${r.id}`,
    });
  }

  for (const r of db
    .select()
    .from(stories)
    .where(or(likeAny(stories.title), likeAny(stories.storyText), likeAny(stories.submittedBy)))
    .limit(8)
    .all()) {
    results.push({
      kind: "stories",
      id: r.id,
      title: r.title,
      subtitle: r.submittedBy ? `Shared by ${r.submittedBy}` : "",
      href: `/archive/stories?edit=${r.id}`,
    });
  }

  for (const r of db
    .select()
    .from(sponsors)
    .where(or(likeAny(sponsors.businessName), likeAny(sponsors.contactName), likeAny(sponsors.sponsorshipPackage)))
    .limit(8)
    .all()) {
    results.push({
      kind: "sponsors",
      id: r.id,
      title: r.businessName,
      subtitle: [r.sponsorshipPackage, r.contactName].filter(Boolean).join(" · "),
      href: `/archive/sponsors?edit=${r.id}`,
    });
  }

  for (const r of db
    .select()
    .from(timelineEvents)
    .where(or(likeAny(timelineEvents.title), likeAny(timelineEvents.description), likeAny(timelineEvents.source)))
    .limit(8)
    .all()) {
    results.push({
      kind: "timeline",
      id: r.id,
      title: r.title,
      subtitle: r.year ? String(r.year) : "",
      href: `/archive/timeline?edit=${r.id}`,
    });
  }

  return results.slice(0, 30);
}
