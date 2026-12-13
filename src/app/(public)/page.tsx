import Link from "next/link";
import {
  BookOpen,
  Camera,
  FileText,
  HeartHandshake,
  Mic,
  ScrollText,
  Users,
} from "lucide-react";

const COLLECT = [
  { icon: Camera, label: "Photographs" },
  { icon: FileText, label: "Programme Scans" },
  { icon: Users, label: "Team Sheets" },
  { icon: HeartHandshake, label: "Stories & Memories" },
  { icon: ScrollText, label: "Newspaper Articles" },
  { icon: BookOpen, label: "Historical Documents" },
  { icon: Mic, label: "Sponsor Information" },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="border-b border-navy-950/10 bg-navy-950 text-white">
        <div className="mx-auto max-w-5xl px-6 py-20 md:py-28">
          <p className="text-xs font-semibold tracking-[0.2em] text-gold uppercase">
            Since 1978 · Preparing for the 50th Anniversary, 2028
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl leading-tight font-semibold md:text-5xl">
            New Malden Little League Archive
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75">
            Preserving the history of New Malden Little League Football since 1978. As part of
            preparations for the league&apos;s 50th Anniversary in 2028 we are collecting
            photographs, programmes, newspaper articles, memories and other historical materials.
            These contributions will help build the official NMLL 50th Anniversary Programme and
            preserve the history of the league for future generations.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/contribute"
              className="rounded-full bg-gold px-6 py-3 text-sm font-semibold text-navy-950 transition hover:brightness-105"
            >
              Contribute to the Archive
            </Link>
            <Link
              href="/about"
              className="rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              About the Project
            </Link>
          </div>
        </div>
      </section>

      {/* What we're collecting */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="font-display text-2xl font-semibold">What we are collecting</h2>
        <p className="mt-2 max-w-2xl text-navy-950/65">
          Every contribution is reviewed by the archive team before it is added — nothing is
          published automatically, and safeguarding always comes first.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {COLLECT.map(({ icon: Icon, label }) => (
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

      {/* Workflow */}
      <section className="border-y border-navy-950/10 bg-white/70">
        <div className="mx-auto max-w-5xl px-6 py-16">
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
                <div className="text-xs font-semibold tracking-widest text-gold uppercase">
                  {c.step}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-navy-950/70">{c.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 max-w-3xl text-sm text-navy-950/60">
            Selected material will be published on this site as a permanent digital history of the
            league after the 2028 anniversary. Until then the archive stays private, and only
            content explicitly approved for the future public archive ever appears here.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-6 py-16 text-center">
        <h2 className="font-display text-3xl font-semibold">Have something to share?</h2>
        <p className="mx-auto mt-3 max-w-xl text-navy-950/65">
          A shoebox of photographs, a stack of programmes, a newspaper cutting or simply a memory —
          it all belongs in the archive.
        </p>
        <Link
          href="/contribute"
          className="mt-6 inline-block rounded-full bg-navy-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-navy-900"
        >
          Send your contribution
        </Link>
      </section>
    </>
  );
}
