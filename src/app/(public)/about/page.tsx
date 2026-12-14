import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PhotoBacking } from "@/components/public/PhotoBacking";

export const metadata: Metadata = {
  title: "About",
  description:
    "The story of New Malden Little League since 1978 — how the league began, and how the 50th Anniversary Archive is preserving its photographs, programmes and memories.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="relative overflow-hidden">
      <PhotoBacking tone="warm" opacity={0.13} />
      <div className="relative mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-display text-3xl font-semibold">About the project</h1>
        <div className="prose-archive mt-8 space-y-5 text-[15px] leading-relaxed text-navy-950/75">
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
            automatically. Because we work with a youth football organisation, safeguarding comes
            first: for material newer than July 2009, children&apos;s names, current player details
            and personal contact information are never published. Older material sometimes already
            carries names — the original 1978 programme, for example — and those may be kept where
            everyone involved is an adult: material dated July 2009 or earlier, all 18 or over by
            July 2027. Any future public pages will only show material that has been explicitly
            approved.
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
