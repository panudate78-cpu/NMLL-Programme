import { publicPageMetadata } from "@/lib/public-metadata";
import Link from "next/link";
import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { sponsors, timelineEvents } from "@/db/schema";
import { PhotoBacking } from "@/components/public/PhotoBacking";
import { TIMELINE_HIGHLIGHTS_SHOWN } from "@/lib/features";

export const dynamic = "force-dynamic";

export const metadata = {
  ...publicPageMetadata({
    title: "Timeline Highlights",
    description:
      "Selected moments from New Malden Little League history, including milestone seasons, community football and the league's anniversary archive.",
    path: "/timeline-highlights",
  }),
  robots: TIMELINE_HIGHLIGHTS_SHOWN
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

/**
 * Optional public timeline. Only records explicitly marked for the future
 * public archive are shown — the safeguarding default keeps everything else
 * private, so this page is intentionally sparse until after the anniversary.
 */
export default async function TimelineHighlightsPage() {
  const db = await getDb();
  const events = await db
    .select()
    .from(timelineEvents)
    .where(eq(timelineEvents.visibility, "future_public"))
    .orderBy(desc(timelineEvents.year))
    .limit(50);
  // Past and present sponsors approved for publication — business name and
  // year only; contact details never leave the admin archive.
  const sponsorRows = await db
    .select({ id: sponsors.id, businessName: sponsors.businessName, year: sponsors.year })
    .from(sponsors)
    .where(eq(sponsors.visibility, "future_public"))
    .orderBy(asc(sponsors.year), asc(sponsors.businessName))
    .limit(200);

  return (
    <div className="relative overflow-hidden">
      <PhotoBacking tone="warm" opacity={0.12} />
      <div className="relative mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-display text-3xl font-semibold">Timeline highlights</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-navy-950/70">
          A growing selection of moments from the league&apos;s history — from the founding season in
          1978 to the present day.
        </p>

        {events.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-navy-950/20 bg-white p-10 text-center">
            <p className="text-navy-950/65">
              Highlights are being prepared. The full timeline will be published here once selected
              material has been approved for the public archive — after the 50th Anniversary in 2028.
            </p>
            <Link
              href="/contribute"
              className="mt-5 inline-block rounded-full bg-navy-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
            >
              Help us build it
            </Link>
          </div>
        ) : (
          <ol className="mt-10 space-y-6">
            {events.map((e) => (
              <li key={e.id} className="relative border-l border-navy-950/15 pl-6">
                <span className="absolute top-1.5 -left-[5px] size-2.5 rounded-full bg-gold" />
                <div className="text-xs font-semibold tracking-widest text-gold uppercase">
                  {String(e.year)}
                </div>
                <h2 className="mt-1 font-display text-lg font-semibold">{e.title}</h2>
                {e.description ? (
                  <p className="mt-1 text-sm leading-relaxed text-navy-950/70">{e.description}</p>
                ) : null}
              </li>
            ))}
          </ol>
        )}

        {sponsorRows.length > 0 ? (
          <div className="mt-14 border-t border-navy-950/10 pt-10">
            <div className="text-xs font-semibold tracking-widest text-gold uppercase">Sponsors</div>
            <h2 className="mt-2 font-display text-xl font-semibold">With thanks to our sponsors</h2>
            <p className="mt-2 text-sm leading-relaxed text-navy-950/70">
              Businesses who have backed New Malden Little League — past and present.
            </p>
            <ul className="mt-6 grid gap-x-10 sm:grid-cols-2">
              {sponsorRows.map((s) => (
                <li
                  key={s.id}
                  className="flex items-baseline justify-between gap-4 border-b border-navy-950/5 py-2 text-[15px]"
                >
                  <span className="font-medium text-navy-950">{s.businessName}</span>
                  {s.year ? (
                    <span className="shrink-0 text-xs text-navy-950/45">{String(s.year)}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
