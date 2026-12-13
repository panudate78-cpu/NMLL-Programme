import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-3xl font-semibold">About the project</h1>
      <figure className="mt-8 float-none mx-auto w-fit rounded-2xl border border-navy-950/10 bg-white p-6 text-center">
        <Image
          src="/nmll-league-logo.jpeg"
          alt="The original New Malden Little League Football logo"
          width={2046}
          height={1982}
          className="mx-auto h-auto w-48 md:w-60"
        />
        <figcaption className="mt-3 text-xs text-navy-950/50">
          The original New Malden Little League Football logo
        </figcaption>
      </figure>
      <div className="prose-archive mt-8 clear-both space-y-5 text-[15px] leading-relaxed text-navy-950/75">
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
        <h2 className="pt-2 font-display text-xl font-semibold">How contributions work</h2>
        <p>
          Everything submitted through our Contribute page is reviewed by the archive team before
          it is added. Nothing becomes part of the archive — or appears anywhere publicly —
          automatically. Because we work with a youth football organisation, safeguarding comes
          first: children&apos;s names, current player details and personal contact information are
          never published, and any future public pages will only show material that has been
          explicitly approved.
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
  );
}
