import { notFound } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { photos, programmes, timelineEvents } from "@/db/schema";
import { ProgrammeBuilder } from "@/components/programme/builder/ProgrammeBuilder";
import { getPages } from "@/lib/programme/store";
import { resolvePages } from "@/lib/programme/resolve";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata = { title: "Programme Builder — NMLL Archive" };

export default async function ProgrammeBuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  ensureSeeded();
  const { id } = await params;
  const programme = db.select().from(programmes).where(eq(programmes.id, Number(id))).get();
  if (!programme) notFound();

  const pages = getPages(programme.id);
  const previewPages = resolvePages(pages);

  const decadeRows = db
    .select({ decade: timelineEvents.decade, n: sql<number>`count(*)` })
    .from(timelineEvents)
    .groupBy(timelineEvents.decade)
    .all();
  const photoDecades = db
    .select({ decade: photos.decade })
    .from(photos)
    .groupBy(photos.decade)
    .all();

  const decades = Array.from(
    new Set([...decadeRows.map((d) => d.decade), ...photoDecades.map((d) => d.decade)]),
  )
    .filter((d) => /^\d{4}s$/.test(d))
    .sort();

  return (
    <ProgrammeBuilder
      programme={{
        id: programme.id,
        title: programme.title,
        subtitle: programme.subtitle,
        year: programme.year,
        edition: programme.edition,
      }}
      pages={pages}
      previewPages={previewPages}
      decades={decades}
    />
  );
}
