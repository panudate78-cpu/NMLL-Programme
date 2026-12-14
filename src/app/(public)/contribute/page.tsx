import { publicPageMetadata } from "@/lib/public-metadata";
import { ContributeForm } from "@/components/public/ContributeForm";
import { PhotoBacking } from "@/components/public/PhotoBacking";

export const metadata = publicPageMetadata({
  title: "Contribute",
  description:
    "Share New Malden Little League photographs, programmes, team sheets, stories and memories for the 50th Anniversary Archive and programme.",
  path: "/contribute",
});

export default function ContributePage() {
  return (
    <div className="relative overflow-hidden">
      <PhotoBacking tone="warm" opacity={0.12} />
      <div className="relative mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-display text-3xl font-semibold">Contribute to the archive</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-navy-950/70">
          Contributions are the heart of this project — we are gathering material for the official
          NMLL 50th Anniversary Programme and the celebration at Manor Park in summer 2028. Send us
          photographs, programme scans, team sheets, stories, memories, newspaper articles,
          historical documents, sponsor information or video links. Every submission is reviewed by
          the archive team before anything is added — nothing appears publicly on its own.
        </p>
        <div className="mt-8 rounded-2xl border border-navy-950/10 bg-white p-6 md:p-8">
          <ContributeForm blobEnabled={Boolean(process.env.BLOB_READ_WRITE_TOKEN)} />
        </div>
        <p className="mt-6 text-sm text-navy-950/55">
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
