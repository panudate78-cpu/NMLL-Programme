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

export default function HomePage() {
  return (
    <>
      {/* Header banner — the NMLL Archive logo, scaled for desktop, tablet and mobile */}
      <section className="border-b border-navy-950/10 bg-white">
        <div className="mx-auto max-w-4xl px-5 pt-10 pb-14 md:px-8 md:pt-14 md:pb-16">
          <Image
            src="/nmll-archive-logo.webp"
            alt="NMLL Archive — preserving the history of New Malden Little League, established 1978"
            width={3448}
            height={1248}
            priority
            className="mx-auto h-auto w-full max-w-2xl"
          />
          <div className="mx-auto mt-10 max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">
              Since 1978 · Preparing for the 50th Anniversary, 2028
            </p>
            <h1 className="mt-4 font-display text-3xl leading-tight font-semibold text-navy-950 md:text-4xl">
              New Malden Little League Archive
            </h1>
            <p className="mt-5 text-[15px] leading-relaxed text-navy-950/70 md:text-base">
              Preserving the history of New Malden Little League Football since 1978. As part of
              preparations for the league&apos;s 50th Anniversary in 2028 we are collecting
              photographs, programmes, newspaper articles, memories and other historical materials.
              These contributions will help build the official NMLL 50th Anniversary Programme and
              preserve the history of the league for future generations.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/contribute"
                className="rounded-full bg-navy-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-navy-900"
              >
                Contribute to the Archive
              </Link>
              <Link
                href="/about"
                className="rounded-full border border-navy-950/20 px-6 py-3 text-sm font-semibold text-navy-950 transition hover:bg-navy-950/5"
              >
                About the Project
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 50th Anniversary Celebration, summer 2028 */}
      <section className="bg-navy-950 text-white">
        <div className="mx-auto max-w-5xl px-6 py-16">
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
      <section className="mx-auto max-w-5xl px-6 py-16">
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
      </section>

      {/* Who we'd particularly like to hear from */}
      <section className="border-y border-navy-950/10 bg-white/70">
        <div className="mx-auto max-w-5xl px-6 py-16">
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
          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-navy-950/65">
            We are also keen to hear from former players who went on to play professionally, coach,
            referee, or who remain involved in football today.
          </p>
          <p className="mt-4 max-w-3xl font-display text-lg text-navy-950">
            Whether your involvement was in 1978, 1988, 1998, 2008, 2018 or today — we&apos;d love
            to hear from you.
          </p>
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

      {/* CTA */}
      <section className="border-t border-navy-950/10 bg-white/70">
        <div className="mx-auto max-w-3xl px-6 py-16 text-center">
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
