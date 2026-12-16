import { desc, ilike, or, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { OWNER_COOKIE } from "@/lib/owner-cookie";
import {
  activity,
  documents,
  people,
  photos,
  sponsors,
  stories,
  timelineEvents,
  videos,
  pageViews,
  rsvpInterest,
} from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";

export interface Stats {
  photos: number;
  timelineEvents: number;
  stories: number;
  documents: number;
  people: number;
  videos: number;
  sponsors: number;
  sponsorsPaid: number;
  sponsorTotalPence: number;
  programmePages: number;
  programmeAssets: number;
  pendingSubmissions: number;
  pageViewsTotal: number;
  pageViewsToday: number;
  rsvpRegistrations: number;
  rsvpEstimatedAttendance: number;
  recentActivity: (typeof activity.$inferSelect)[];
}

export async function getStats(): Promise<Stats> {
  await ensureSeeded();
  const db = await getDb();

  const count = async (table: "photos" | "timeline_events" | "stories" | "documents" | "people" | "videos") => {
    const row = await db.execute<{ n: number }>(sql.raw(`select count(*)::int as n from ${table}`));
    return Number(row.rows[0]?.n ?? 0);
  };

  const photosCount = await count("photos");
  const timelineCount = await count("timeline_events");
  const storiesCount = await count("stories");
  const docsCount = await count("documents");
  const peopleCount = await count("people");
  const videosCount = await count("videos");

  const sponsorRow = (
    await db.execute<{ n: number; paid: number; total: number }>(
      sql`select count(*)::int as n,
                 coalesce(sum(case when paid then 1 else 0 end), 0)::int as paid,
                 coalesce(sum(amount), 0)::int as total
          from sponsors`,
    )
  ).rows[0];

  const programmePagesCount = await db.execute<{ n: number }>(
    sql`select count(*)::int as n from programme_pages`,
  );

  const programmePages = Number(programmePagesCount.rows[0]?.n ?? 0);

  const viewRows = (
    await db.execute<{ n: number }>(sql`select coalesce(sum(views), 0)::int as n from page_views`)
  ).rows;
  const viewToday = (
    await db.execute<{ n: number }>(
      sql`select coalesce(views, 0)::int as n from page_views where day = ${todayKey()}`,
    )
  ).rows;

  const assetRows = await db.execute<{ n: number }>(
    sql`select
          (select count(*)::int from photos where include_in_programme) +
          (select count(*)::int from stories where include_in_programme) +
          (select count(*)::int from timeline_events where include_in_programme) +
          (select count(*)::int from sponsors where include_in_programme) +
          (select count(*)::int from documents where include_in_programme) as n`,
  );
  const assets = Number(assetRows.rows[0]?.n ?? 0);

  const pendingRow = await db.execute<{ n: number }>(
    sql`select count(*)::int as n from submissions where status = 'pending'`,
  );

  const rsvpRows = await db.select({ groupSize: rsvpInterest.groupSize }).from(rsvpInterest);
  const rsvpEstimatedAttendance = rsvpRows
    .map((row) => Number(row.groupSize))
    .filter((value) => Number.isInteger(value) && value >= 1 && value <= 100)
    .reduce((total, value) => total + value, 0);

  const recent = await db
    .select()
    .from(activity)
    .orderBy(desc(activity.createdAt))
    .limit(10);

  return {
    photos: photosCount,
    timelineEvents: timelineCount,
    stories: storiesCount,
    documents: docsCount,
    people: peopleCount,
    videos: videosCount,
    sponsors: Number(sponsorRow?.n ?? 0),
    sponsorsPaid: Number(sponsorRow?.paid ?? 0),
    sponsorTotalPence: Number(sponsorRow?.total ?? 0),
    programmePages,
    programmeAssets: assets,
    pendingSubmissions: Number(pendingRow.rows[0]?.n ?? 0),
    pageViewsTotal: Number(viewRows[0]?.n ?? 0),
    pageViewsToday: Number(viewToday[0]?.n ?? 0),
    rsvpRegistrations: rsvpRows.length,
    rsvpEstimatedAttendance,
    recentActivity: recent,
  };
}

/** Today's UTC key — matches page_views.day. */
function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Count one visit to the public site (called from the public layout).
 * A plain per-day hit count — no cookies, no personal data. The counter
 * must never break the page, so failures are swallowed by the caller.
 */
export async function trackPageView(): Promise<void> {
  // The owner's own browser (marked by the proxy on successful /admin login)
  // is excluded from the public counter.
  const jar = await cookies();
  if (jar.get(OWNER_COOKIE)) return;
  const db = await getDb();
  await db
    .insert(pageViews)
    .values({ day: todayKey(), views: 1 })
    .onConflictDoUpdate({
      target: pageViews.day,
      set: { views: sql`${pageViews.views} + 1` },
    });
}

// ─── Global search ──────────────────────────────────────────────────────────

export type SearchKind =
  | "photos"
  | "people"
  | "documents"
  | "stories"
  | "sponsors"
  | "timeline"
  | "videos";

export interface SearchResult {
  kind: SearchKind;
  id: number;
  title: string;
  subtitle: string;
  href: string;
}

export async function searchAll(q: string): Promise<SearchResult[]> {
  const term = `%${q.trim()}%`;
  if (!q.trim()) return [];
  const match = (col: Parameters<typeof ilike>[0]) => ilike(col, term);

  const db = await getDb();
  const results: SearchResult[] = [];

  for (const r of await db
    .select()
    .from(photos)
    .where(
      or(
        match(photos.title),
        match(photos.description),
        match(photos.tags),
        match(photos.people),
        match(photos.contributor),
        match(photos.teams),
      ),
    )
    .limit(8)) {
    results.push({
      kind: "photos",
      id: r.id,
      title: r.title,
      subtitle: [r.year, r.contributor].filter(Boolean).join(" · "),
      href: `/admin/archive/photos?edit=${r.id}`,
    });
  }

  for (const r of await db
    .select()
    .from(people)
    .where(or(match(people.firstName), match(people.lastName), match(people.role), match(people.yearsInvolved), match(people.notes)))
    .limit(8)) {
    results.push({
      kind: "people",
      id: r.id,
      title: `${r.firstName} ${r.lastName}`.trim(),
      subtitle: `${r.role}${r.yearsInvolved ? ` · ${r.yearsInvolved}` : ""}`,
      href: `/admin/archive/people?edit=${r.id}`,
    });
  }

  for (const r of await db
    .select()
    .from(documents)
    .where(or(match(documents.title), match(documents.description), match(documents.contributor), match(documents.documentType)))
    .limit(8)) {
    results.push({
      kind: "documents",
      id: r.id,
      title: r.title,
      subtitle: [r.year, r.documentType].filter(Boolean).join(" · "),
      href: `/admin/archive/documents?edit=${r.id}`,
    });
  }

  for (const r of await db
    .select()
    .from(stories)
    .where(or(match(stories.title), match(stories.storyText), match(stories.submittedBy)))
    .limit(8)) {
    results.push({
      kind: "stories",
      id: r.id,
      title: r.title,
      subtitle: r.submittedBy ? `Shared by ${r.submittedBy}` : "",
      href: `/admin/archive/stories?edit=${r.id}`,
    });
  }

  for (const r of await db
    .select()
    .from(sponsors)
    .where(or(match(sponsors.businessName), match(sponsors.contactName), match(sponsors.sponsorshipPackage)))
    .limit(8)) {
    results.push({
      kind: "sponsors",
      id: r.id,
      title: r.businessName,
      subtitle: [r.sponsorshipPackage, r.contactName].filter(Boolean).join(" · "),
      href: `/admin/archive/sponsors?edit=${r.id}`,
    });
  }

  for (const r of await db
    .select()
    .from(timelineEvents)
    .where(or(match(timelineEvents.title), match(timelineEvents.description), match(timelineEvents.source)))
    .limit(8)) {
    results.push({
      kind: "timeline",
      id: r.id,
      title: r.title,
      subtitle: r.year ? String(r.year) : "",
      href: `/admin/archive/timeline?edit=${r.id}`,
    });
  }

  for (const r of await db
    .select()
    .from(videos)
    .where(or(match(videos.title), match(videos.description), match(videos.url)))
    .limit(8)) {
    results.push({
      kind: "videos",
      id: r.id,
      title: r.title,
      subtitle: r.year ? String(r.year) : "",
      href: `/admin/archive/videos?edit=${r.id}`,
    });
  }

  return results.slice(0, 30);
}
