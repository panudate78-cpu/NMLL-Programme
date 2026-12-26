import { publicPageMetadata } from "@/lib/public-metadata";
import Image from "next/image";
import Link from "next/link";
import { EditorialHero } from "@/components/public/EditorialHero";

export const metadata = publicPageMetadata({
  title: "About",
  description:
    "The story of New Malden Little League since 1978 — how the league began, and how the 50th Anniversary Archive is preserving its photographs, programmes and memories.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div>
      <EditorialHero
        eyebrow="Our story · Est. 1978"
        title="A community story, carefully preserved"
        description="The New Malden Little League Archive is bringing together the photographs, programmes and memories that tell the story of local football since 1978."
        image="/finals-day-presentation.webp"
      />
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
        <div className="prose-archive mx-auto max-w-4xl space-y-6 rounded-2xl border border-navy-950/10 bg-white p-6 text-[15px] leading-7 text-navy-950/80 shadow-[0_12px_40px_rgba(13,31,51,0.07)] sm:p-10">
          <p>
            The New Malden Little League Archive is a community project to collect, organise and
            preserve the history of New Malden Little League Football — a league that has been part
            of local life since 1978.
          </p>
          <p>
            Over the next 18 months the project has three priorities: collecting historical
            information from across the community, building and organising the archive, and creating
            the official NMLL 50th Anniversary Programme for 2028.
          </p>
          <p>
            The project also covers the club&apos;s 50th Anniversary Event — a celebration planned
            for summer 2028. The details are still being confirmed, and once they are we&apos;ll be
            looking for volunteers to help on the day.
          </p>
          <figure className="overflow-hidden rounded-2xl border border-navy-950/10 bg-white">
            <Image
              src="/finals-day-presentation.webp"
              alt="Finals day — Senior League winners collect their trophies beside the New Malden Little League gazebos"
              width={1600}
              height={1146}
              className="h-auto w-full"
            />
            <figcaption className="border-t border-navy-950/10 px-4 py-3 text-xs text-navy-950/55">
              Finals Day 2026 — last season&apos;s Senior League winners.
            </figcaption>
          </figure>
          <h2 className="pt-2 font-display text-xl font-semibold">How contributions work</h2>
          <p>
            Everything submitted through our Contribute page is reviewed by the archive team before
            it is added. Nothing becomes part of the archive — or appears anywhere publicly —
            automatically. Names may be included in approved website and programme material; we
            avoid using children&apos;s names in social-media posts. Current player details and
            personal contact information are not published. Any future public pages will only show
            material that has been explicitly approved.
          </p>
          <h2 className="pt-2 font-display text-xl font-semibold">After the anniversary</h2>
          <p>
            The 50th Anniversary Programme is the first output of the project. After the 2028
            anniversary, selected material will gradually be published here as the league&apos;s
            permanent digital history.
          </p>
          <div className="flex gap-3 pt-4">
            <Link
              href="/contribute"
              className="rounded-full bg-navy-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
            >
              Contribute
            </Link>
            <Link
              href="/contact"
              className="rounded-full border border-navy-950/20 px-5 py-2.5 text-sm font-semibold hover:bg-navy-950/5"
            >
              Contact us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
