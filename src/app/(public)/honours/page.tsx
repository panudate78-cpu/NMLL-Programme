import { publicPageMetadata } from "@/lib/public-metadata";
import { notFound } from "next/navigation";
import { PhotoBacking } from "@/components/public/PhotoBacking";
import { HONOURS, byDecade, type HonoursSection } from "@/lib/honours";
import { HONOURS_UNVEILED } from "@/lib/features";

export const metadata = {
  ...publicPageMetadata({
    title: "Honours Board",
    description:
      "Season-by-season New Malden Little League winners for senior and junior leagues, cups and plates, from 1978/79 onward.",
    path: "/honours",
  }),
  robots: HONOURS_UNVEILED ? { index: true, follow: true } : { index: false, follow: false },
};

function Cell({ value, muted = false }: { value: string; muted?: boolean }) {
  if (!value) return <span className="text-navy-950/30">&mdash;</span>;
  return <span className={muted ? "text-navy-950/65" : undefined}>{value}</span>;
}

function HonoursTable({ section }: { section: HonoursSection }) {
  const blocks = byDecade(section.rows);
  return (
    <>
      {blocks.map((block) => (
        <div key={block.decade} className="mt-10">
          <div className="mb-3 flex items-center gap-4">
            <h3 className="font-display text-lg font-semibold">{block.decade}</h3>
            <span className="h-px flex-1 bg-navy-950/10" />
          </div>
          <div className="overflow-x-auto rounded-xl border border-navy-950/10 bg-white">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b-2 border-navy-950/10 text-left text-[11px] uppercase tracking-wider text-navy-950/60">
                  <th className="px-4 py-3 font-semibold">Season</th>
                  <th className="px-3 py-3 font-semibold">League</th>
                  <th className="px-3 py-3 font-semibold">Cup</th>
                  <th className="px-3 py-3 font-semibold">Plate</th>
                  <th className="px-3 py-3 font-semibold">Sportsmanship</th>
                  <th className="px-3 py-3 font-semibold">Lge R-Up</th>
                  <th className="px-3 py-3 font-semibold">Cup R-Up</th>
                  <th className="px-3 py-3 font-semibold">Plate R-Up</th>
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row) => (
                  <tr key={row.season} className="border-b border-navy-950/8 last:border-0 hover:bg-navy-950/[0.03]">
                    <td className="whitespace-nowrap px-4 py-2.5 font-semibold">{row.season}</td>
                    <td className="px-3 py-2.5 font-medium">
                      <Cell value={row.league} />
                    </td>
                    <td className="px-3 py-2.5 font-medium">
                      <Cell value={row.cup} />
                    </td>
                    <td className="px-3 py-2.5 font-medium">
                      <Cell value={row.plate} />
                    </td>
                    <td className="px-3 py-2.5">
                      <Cell value={row.sportsmanship} />
                    </td>
                    <td className="px-3 py-2.5">
                      <Cell value={row.leagueRu} muted />
                    </td>
                    <td className="px-3 py-2.5">
                      <Cell value={row.cupRu} muted />
                    </td>
                    <td className="px-3 py-2.5">
                      <Cell value={row.plateRu} muted />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </>
  );
}

function TotalsTable({ section }: { section: HonoursSection }) {
  return (
    <div className="mt-10">
      <div className="mb-3 flex items-center gap-4">
        <h3 className="font-display text-lg font-semibold">All-time honours</h3>
        <span className="h-px flex-1 bg-navy-950/10" />
      </div>
      <div className="overflow-x-auto rounded-xl border border-navy-950/10 bg-white">
        <table className="w-full max-w-lg text-sm">
          <thead>
            <tr className="border-b-2 border-navy-950/10 text-left text-[11px] uppercase tracking-wider text-navy-950/60">
              <th className="px-4 py-3 font-semibold">Team</th>
              <th className="px-4 py-3 font-semibold">League</th>
              <th className="px-4 py-3 font-semibold">Cup</th>
              <th className="px-4 py-3 font-semibold">Plate</th>
            </tr>
          </thead>
          <tbody>
            {section.totals.map((t) => (
              <tr key={t.team} className="border-b border-navy-950/8 last:border-0">
                <td className="px-4 py-2.5 font-semibold">{t.team}</td>
                <td className="px-4 py-2.5">{t.league || <span className="text-navy-950/30">&mdash;</span>}</td>
                <td className="px-4 py-2.5">{t.cup || <span className="text-navy-950/30">&mdash;</span>}</td>
                <td className="px-4 py-2.5">{t.plate || <span className="text-navy-950/30">&mdash;</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function HonoursPage() {
  // Hidden until the archive project is fully unveiled — see src/lib/features.ts.
  if (!HONOURS_UNVEILED) notFound();
  return (
    <div className="relative overflow-hidden">
      <PhotoBacking tone="warm" opacity={0.12} />
      <div className="relative mx-auto max-w-5xl px-6 py-16">
        <h1 className="font-display text-3xl font-semibold">Honours board</h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-navy-950/70">
          Every season, every champion — the Senior League since the league&apos;s first season in
          1978/79 and the junior section since it began in 1987/88. League, cup and plate winners,
          runners-up and the sportsmanship trophies, decade by decade.
        </p>

        {HONOURS.map((section) => (
          <section key={section.key} className="mt-12" id={section.key}>
            <div className="flex items-baseline gap-3">
              <h2 className="font-display text-2xl font-semibold">{section.title}</h2>
              <span className="text-sm text-navy-950/55">
                {section.rows.length} seasons &middot; {section.rows[section.rows.length - 1].season} to{" "}
                {section.rows[0].season}
              </span>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy-950/70">{section.blurb}</p>
            <p className="mt-1 text-[13px] text-navy-950/55">
              Sportsmanship Trophy: {section.trophy}
            </p>
            <HonoursTable section={section} />
            <TotalsTable section={section} />
          </section>
        ))}

        <p className="mt-14 rounded-xl border-l-4 border-gold bg-gold/10 px-5 py-4 text-sm leading-relaxed text-navy-950/80">
          Missing a season, or spotted something wrong? If the club&apos;s records differ from these
          boards, <a href="/contact" className="font-medium underline underline-offset-2">get in touch</a> and
          we&apos;ll correct them.
        </p>
      </div>
    </div>
  );
}
