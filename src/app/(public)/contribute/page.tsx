import { publicPageMetadata } from "@/lib/public-metadata";
import { ContributeForm } from "@/components/public/ContributeForm";
import { EditorialHero } from "@/components/public/EditorialHero";

export const metadata = publicPageMetadata({
  title: "Contribute",
  description:
    "Share New Malden Little League photographs, programmes, team sheets, stories and memories for the 50th Anniversary Archive and programme.",
  path: "/contribute",
});

export default function ContributePage() {
  return (
    <div>
      <EditorialHero
        eyebrow="Help preserve our story"
        title="Your memories belong in the archive"
        description="We’re gathering material for the official NMLL 50th Anniversary Programme and the 2028 celebration at Manor Park. Every submission is reviewed by the archive team before anything is added."
        image="/gallery/finals-day-01.webp"
      />
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
        <div className="mb-6 rounded-xl border border-gold/25 bg-gold/10 px-5 py-4 text-sm leading-relaxed text-navy-950/85">
          Photographs, programme scans, team sheets, stories, memories, newspaper articles, historical documents, sponsor information and video links are all welcome. Nothing is published automatically.
        </div>
        <div className="rounded-2xl border border-navy-950/10 bg-white p-5 shadow-[0_12px_40px_rgba(13,31,51,0.08)] sm:p-8">
          <ContributeForm blobEnabled={Boolean(process.env.BLOB_READ_WRITE_TOKEN)} />
        </div>
        <p className="mt-6 text-sm text-navy-950/65">
          Prefer email? Write to us via the{" "}
          <a href="/contact" className="underline underline-offset-2">
            contact page
          </a>{" "}
          and we will get back to you.
        </p>
      </div>
    </div>
  );
}
