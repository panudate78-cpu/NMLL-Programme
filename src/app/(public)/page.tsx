import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  Camera,
  FileText,
  HeartHandshake,
  Mail,
  Star,
  Trophy,
  Video,
} from "lucide-react";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { sponsors } from "@/db/schema";
import { fileUrl } from "@/lib/file-url";
import { PhotoBacking } from "@/components/public/PhotoBacking";

export const metadata: Metadata = {
  // A descriptive, unambiguous brand title for search results.
  title: { absolute: "New Malden Little League Archive | 50th Anniversary" },
  description:
    "The official archive of New Malden Little League football since 1978. Explore photographs, stories, timeline highlights and sponsor history, and contribute to the 50th Anniversary Programme — a community project preserving half a century of local football.",
  alternates: { canonical: "/" },
};

/** Search engines' knowledge panel feed: who we are + what the site is. */
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SportsOrganization",
      "@id": "https://www.nmllarchive.co.uk/#organization",
      name: "New Malden Little League",
      alternateName: ["NMLL", "New Malden Little League Archive", "NMLL Archive"],
      sport: "Association football",
      areaServed: "New Malden, England",
      url: "https://www.nmllarchive.co.uk",
      logo: "https://www.nmllarchive.co.uk/nmll-league-logo.png",
      foundingDate: "1978",
      description:
        "New Malden Little League is a community football league established in 1978. This archive preserves its first fifty years of photographs, programmes, stories and memories.",
    },
    {
      "@type": "WebSite",
      "@id": "https://www.nmllarchive.co.uk/#website",
      url: "https://www.nmllarchive.co.uk",
      name: "New Malden Little League Archive",
      alternateName: "NMLL Archive",
      publisher: { "@id": "https://www.nmllarchive.co.uk/#organization" },
    },
  ],
};

const LOOKING_FOR = [
  { icon: Camera, label: "Team photographs and action shots" },
  { icon: FileText, label: "Newspaper articles and match reports" },
  { icon: Video, label: "Videos and recordings" },
  { icon: Trophy, label: "Trophy and presentation photographs" },
  { icon: BookOpen, label: "Programmes, newsletters and memorabilia" },
  { icon: HeartHandshake, label: "Stories, memories and recollections" },
];

const CELEBRATION = [
  "Football tournaments and exhibition matches",
  "Live music and entertainment",
  "BBQ, food and refreshments",
  "Family games and activities",
  "Special presentations and recognition of those who have contributed to the league over the years",
  "The opportunity to catch up with former teammates, coaches, volunteers and friends",
];

const WHO_WE_WANT = [
  "Former players",
  "Managers and coaches",
  "Referees",
  "Committee members and volunteers",
  "Parents and family members",
  "Sponsors and supporters",
];

export default async function HomePage() {
  // Kit sponsors sit alongside the gallery card — same club opt-in flag
  // as the /sponsors section (Archive → Sponsors checkbox).
  const db = await getDb();
  const kitSponsors = await db
    .select()
    .from(sponsors)
    .where(eq(sponsors.currentKitSponsor, true))
    .orderBy(sponsors.businessName);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
      />
      {/* Hero: real club photography, a clear anniversary message and immediate actions. */}
      <section className="relative isolate overflow-hidden bg-navy-950 text-white">
        <Image
          src="/finals-day-presentation.webp"
          alt="New Malden Little League players and families celebrating Finals Day"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-center"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/95 via-navy-950/82 to-navy-950/45" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-gold via-[#e0bd55] to-transparent" />
        <div className="relative mx-auto grid min-h-[560px] max-w-7xl items-center gap-10 px-6 py-16 sm:px-10 lg:min-h-[620px] lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)] lg:gap-14 lg:px-12 lg:py-20">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.22em] text-[#e5c45f] uppercase sm:text-sm">
              <span className="h-px w-8 bg-gold" /> Since 1978 · 50 years in 2028
            </p>
            <h1 className="mt-6 max-w-[15ch] font-display text-5xl leading-[1.04] font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
              Fifty years of football. One community.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-white/80 sm:text-lg sm:leading-8">
              We&apos;re preserving the story of New Malden Little League—from its first teams in 1978 to the generations who have made it part of local life. Help us build the archive and the 50th Anniversary Programme for 2028.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/contribute" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-gold px-6 py-3 text-sm font-bold text-navy-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-[#d1ad49] hover:shadow-xl">
                Contribute to the Archive <span aria-hidden className="ml-2">→</span>
              </Link>
              <Link href="/about" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/35 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/12">
                About the Project
              </Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-sm rounded-2xl border border-white/20 bg-navy-950/55 p-6 shadow-2xl backdrop-blur-sm sm:p-8 lg:justify-self-end">
            <Image
              src="/nmll-archive-logo.webp"
              alt="NMLL Archive — preserving the history of New Malden Little League, established 1978"
              width={3448}
              height={1248}
              priority
              className="h-auto w-full"
            />
            <div className="mt-6 border-t border-white/20 pt-5">
              <p className="text-xs font-bold tracking-[0.18em] text-[#e5c45f] uppercase">A living archive</p>
              <p className="mt-2 text-sm leading-relaxed text-white/80">Photographs, programmes, stories and memories—kept together for the next generation.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Finals day — real NMLL football from last season */}
      <section className="border-b border-navy-950/10 bg-white">
        <div className="mx-auto max-w-5xl px-6 pt-6 pb-8 md:pt-8 md:pb-10">
          <div className="relative overflow-hidden rounded-2xl">
            <Image
              src="/finals-day-presentation.webp"
              alt="Finals day — Senior League winners collect their trophies beside the New Malden Little League gazebos"
              width={1600}
              height={1146}
              className="h-[48vw] max-h-[440px] min-h-[200px] w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/5 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 md:p-6">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-gold uppercase">
                Finals Day 2026
              </p>
              <p className="mt-1 font-display text-base text-white md:text-lg">
                Last season&apos;s Senior League winners
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 50th Anniversary Celebration, summer 2028 */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <PhotoBacking tone="dark" opacity={0.28} />
        <div className="relative mx-auto max-w-5xl px-6 py-16">
          <p className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">
            50th Anniversary Celebration · Summer 2028
          </p>
          <h2 className="mt-3 font-display text-2xl leading-snug font-semibold md:text-3xl">
            A special celebration at Manor Park
          </h2>
          <p className="mt-4 max-w-3xl text-white/75">
            In 2028, New Malden Little League will celebrate an incredible milestone — 50 years of
            grassroots football. To mark the occasion, we are planning a special anniversary
            celebration at Manor Park during the summer of 2028, bringing together past and present
            members of the New Malden Little League family. The day is planned to include:
          </p>
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {CELEBRATION.map((item) => (
              <li key={item} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
                <Star size={15} className="mt-0.5 shrink-0 text-gold" fill="currentColor" />
                <span className="text-sm leading-relaxed text-white/85">{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-3xl text-sm leading-relaxed text-white/60">
            Gathering 50 years&apos; worth of history, photographs, videos and memories is a big
            task — we want to give everyone plenty of time to dig out those forgotten treasures and
            help us create a truly memorable celebration.
          </p>
        </div>
      </section>

      {/* What we're looking for */}
      <section className="relative overflow-hidden">
        <PhotoBacking tone="warm" opacity={0.13} />
        <div className="relative mx-auto max-w-5xl px-6 py-16">
          <h2 className="font-display text-2xl font-semibold">What we&apos;re looking for</h2>
          <p className="mt-2 max-w-2xl text-navy-950/65">
            We would love to hear from anyone who has been involved with the league since its
            formation in 1978. Every contribution is reviewed by the archive team before it is added —
            nothing is published automatically, and safeguarding always comes first.
          </p>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LOOKING_FOR.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-3 rounded-xl border border-navy-950/10 bg-white p-4"
              >
                <Icon size={18} className="shrink-0 text-gold" />
                <span className="text-sm font-medium">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who we'd particularly like to hear from */}
      <section className="relative overflow-hidden border-y border-navy-950/10 bg-white/70">
        <PhotoBacking tone="white" opacity={0.13} />
        <div className="relative mx-auto max-w-5xl px-6 py-16">
          <h2 className="font-display text-2xl font-semibold">
            We&apos;d particularly like to hear from
          </h2>
          <div className="mt-6 flex flex-wrap gap-2.5">
            {WHO_WE_WANT.map((who) => (
              <span
                key={who}
                className="rounded-full border border-navy-950/15 bg-white px-4 py-2 text-sm font-medium text-navy-950/80"
              >
                {who}
              </span>
            ))}
          </div>
          <p className="mt-6 max-w-3xl rounded-xl border-l-4 border-gold bg-gold/10 px-5 py-4 text-base font-medium leading-relaxed text-navy-950 shadow-sm">
            We are also keen to hear from former players who went on to play{" "}
            <strong className="font-semibold">professionally, coach, referee</strong>, or who
            remain involved in football today.
          </p>
          <p className="mt-4 max-w-3xl font-display text-lg text-navy-950">
            Whether your involvement was in 1978, 1988, 1998, 2008, 2018 or today — we&apos;d love
            to hear from you.
          </p>
        </div>
      </section>

      {/* Gallery pointer — the pictures themselves live on /gallery.
          Kit sponsors sit alongside once the club has flagged any. */}
      <section className="mx-auto max-w-5xl px-6 py-12">
        <div className={kitSponsors.length ? "grid gap-6 md:grid-cols-2" : undefined}>
          <Link
            href="/gallery"
            className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-navy-950/10 bg-white px-6 py-5 transition hover:border-gold/50"
          >
            <div>
              <h2 className="font-display text-xl font-semibold">Gallery</h2>
              <p className="mt-1 text-sm text-navy-950/65">
                Finals days, presentations and pictures from across the league.
              </p>
            </div>
            <span className="text-sm font-semibold text-gold underline-offset-4 group-hover:underline">
              View the gallery →
            </span>
          </Link>

          {kitSponsors.length > 0 && (
            <Link
              href="/sponsors"
              className="group flex flex-col justify-between gap-4 rounded-2xl border border-navy-950/10 bg-white px-6 py-5 transition hover:border-gold/50"
            >
              <div>
                <h2 className="font-display text-xl font-semibold">Kit sponsors</h2>
                <p className="mt-1 text-sm text-navy-950/65">
                  Thank you to the local businesses who sponsor our team kits.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {kitSponsors.slice(0, 6).map((s) => {
                  const logo = fileUrl(s.logo);
                  return logo ? (
                    <span
                      key={s.id}
                      className="flex h-9 items-center rounded-md border border-navy-950/10 bg-white px-2"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={logo}
                        alt={s.businessName}
                        className="max-h-7 w-auto max-w-[92px] object-contain"
                      />
                    </span>
                  ) : (
                    <span
                      key={s.id}
                      className="rounded-md border border-navy-950/10 bg-white px-2.5 py-1.5 text-xs font-medium text-navy-950/80"
                    >
                      {s.businessName}
                    </span>
                  );
                })}
                {kitSponsors.length > 6 && (
                  <span className="text-xs font-medium text-navy-950/55">
                    +{kitSponsors.length - 6} more
                  </span>
                )}
              </div>
              <span className="text-sm font-semibold text-gold underline-offset-4 group-hover:underline">
                Meet our sponsors →
              </span>
            </Link>
          )}
        </div>
      </section>

      {/* How the project works */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="font-display text-2xl font-semibold">The project so far</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              step: "1 · Collect",
              text: "Gathering historical information from players, families, volunteers and local businesses across the borough.",
            },
            {
              step: "2 · Archive",
              text: "Organising, categorising and storing every photograph, programme and memory in one searchable archive.",
            },
            {
              step: "3 · Programme",
              text: "Building the official NMLL 50th Anniversary Programme from the archive — the project's first major output.",
            },
          ].map((c) => (
            <div key={c.step} className="rounded-xl border border-navy-950/10 bg-white p-6">
              <div className="text-xs font-semibold tracking-widest text-gold uppercase">{c.step}</div>
              <p className="mt-3 text-sm leading-relaxed text-navy-950/70">{c.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 max-w-3xl text-sm text-navy-950/60">
          Selected material will be published on this site as a permanent digital history of the
          league after the 2028 anniversary. Until then the archive stays private, and only content
          explicitly approved for the future public archive ever appears here.
        </p>
      </section>

      {/* Sponsorship — the programme and the costs of running the league */}
      <section className="border-t border-navy-950/10 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <p className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">
            Support the league
          </p>
          <h2 className="mt-3 font-display text-2xl font-semibold">
            Help pay for the Programme — and the game itself
          </h2>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-navy-950/65">
            We are looking for sponsors to help pay for the 50th Anniversary Programme — sponsors
            receive their own section in the programme — and to help with the other costs related
            to running the whole organisation: kits, equipment and everything it takes to keep New
            Malden Little League playing.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-gold/40 bg-gold/5 p-6">
              <BookOpen size={18} className="text-gold" />
              <h3 className="mt-3 font-display text-lg font-semibold">A section in the Programme</h3>
              <p className="mt-2 text-sm leading-relaxed text-navy-950/70">
                Sponsors help cover the cost of the official NMLL 50th Anniversary Programme and
                receive their own section inside it — a lasting place in the league&apos;s history.
              </p>
            </div>
            <div className="rounded-xl border border-navy-950/10 bg-white p-6">
              <HeartHandshake size={18} className="text-gold" />
              <h3 className="mt-3 font-display text-lg font-semibold">
                Kits, equipment &amp; running costs
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-navy-950/70">
                Contributions also help with the other costs of running the whole organisation —
                kits, equipment and the day-to-day of grassroots football for another generation.
              </p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/sponsors"
              className="inline-flex items-center gap-2 rounded-full bg-navy-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-navy-900"
            >
              Sponsor enquiry form
            </Link>
            <a
              href="mailto:website.nmll@gmail.com?subject=NMLL%20sponsorship"
              className="inline-flex items-center gap-2 rounded-full border border-navy-950/20 px-6 py-3 text-sm font-semibold text-navy-950 transition hover:bg-navy-950/5"
            >
              <Mail size={15} /> Email us instead
            </a>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden border-t border-navy-950/10 bg-white/70">
        <PhotoBacking tone="white" opacity={0.14} />
        <div className="relative mx-auto max-w-3xl px-6 py-16 text-center">
          <h2 className="font-display text-3xl font-semibold">Have something to share?</h2>
          <p className="mx-auto mt-3 max-w-xl text-navy-950/65">
            Memories, photographs, videos or historical items relating to New Malden Little League
            — a shoebox of photographs, a stack of programmes, a newspaper cutting or simply a
            memory, it all belongs in the archive.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/contribute"
              className="rounded-full bg-navy-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-navy-900"
            >
              Send your contribution
            </Link>
            <a
              href="mailto:website.nmll@gmail.com"
              className="inline-flex items-center gap-2 rounded-full border border-navy-950/20 px-6 py-3 text-sm font-semibold text-navy-950 transition hover:bg-navy-950/5"
            >
              <Mail size={15} /> website.nmll@gmail.com
            </a>
          </div>
          <p className="mt-6 text-sm text-navy-950/55">
            Even if you don&apos;t have any memorabilia to share, please help us spread the word.
          </p>
          <p className="mt-8 font-display text-lg text-navy-950/80 italic">
            Once a part of New Malden Little League, always a part of the New Malden Little League
            family.
          </p>
        </div>
      </section>
    </>
  );
}
