import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { documents, people, photos, sponsors, stories, timelineEvents } from "@/db/schema";
import { ProgrammeAssets, type AssetItem } from "@/components/archive/ProgrammeAssets";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata = { title: "Programme Assets — NMLL Archive" };

export default async function ProgrammeAssetsPage() {
  const db = await getDb();
  await ensureSeeded();

  const items: AssetItem[] = [];

  for (const p of await db.select().from(photos).where(eq(photos.includeInProgramme, true)).orderBy(desc(photos.year))) {
    items.push({
      id: p.id,
      kind: "photos",
      title: p.title,
      meta: [p.year ?? "Undated", p.contributor].filter(Boolean).join(" · "),
      detail: p.tags || undefined,
    });
  }
  for (const e of await db.select().from(timelineEvents).where(eq(timelineEvents.includeInProgramme, true)).orderBy(timelineEvents.year)) {
    items.push({ id: e.id, kind: "timeline", title: e.title, meta: String(e.year), detail: e.source || undefined });
  }
  for (const s of await db.select().from(stories).where(eq(stories.includeInProgramme, true)).orderBy(desc(stories.year))) {
    items.push({
      id: s.id,
      kind: "stories",
      title: s.title,
      meta: s.year ? String(s.year) : "Undated",
      detail: s.submittedBy || undefined,
    });
  }
  for (const person of await db.select().from(people).where(eq(people.includeInProgramme, true)).orderBy(people.lastName)) {
    items.push({
      id: person.id,
      kind: "people",
      title: `${person.firstName} ${person.lastName}`.trim(),
      meta: person.role,
      detail: person.yearsInvolved || undefined,
    });
  }
  for (const sp of await db.select().from(sponsors).where(eq(sponsors.includeInProgramme, true))) {
    items.push({
      id: sp.id,
      kind: "sponsors",
      title: sp.businessName,
      meta: sp.sponsorshipPackage,
      money: sp.amount,
    });
  }
  for (const d of await db.select().from(documents).where(eq(documents.includeInProgramme, true)).orderBy(desc(documents.year))) {
    items.push({ id: d.id, kind: "documents", title: d.title, meta: d.year ? String(d.year) : "Undated", detail: d.documentType || undefined });
  }

  return <ProgrammeAssets items={items} />;
}
