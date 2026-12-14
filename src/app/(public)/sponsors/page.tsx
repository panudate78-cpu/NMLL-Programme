import type { Metadata } from "next";
import { SponsorForm } from "@/components/public/SponsorForm";
import { PhotoBacking } from "@/components/public/PhotoBacking";

export const metadata: Metadata = {
  title: "Sponsor the league",
  description:
    "Sponsor the New Malden Little League — support the 50th Anniversary Programme, kits and equipment.",
  alternates: { canonical: "/sponsors" },
};

const STEPS = [
  {
    step: "1",
    title: "Send your details",
    text: "Use the form below — company name, contact details and a line about what you would like to give.",
  },
  {
    step: "2",
    title: "We contact you",
    text: "Someone from the league will get in touch to discuss what you would like to give and answer any questions.",
  },
  {
    step: "3",
    title: "Arrange payment directly",
    text: "Payment is arranged directly with the league — the website never handles money and never stores account details.",
  },
];

export default function SponsorsPage() {
  return (
    <div className="relative overflow-hidden">
      <PhotoBacking tone="warm" opacity={0.12} />
      <div className="relative mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-display text-3xl font-semibold">Sponsor the league</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-navy-950/70">
          Sponsorship helps pay for the official NMLL 50th Anniversary Programme — with a section
          of your own inside it — and the other costs related to running the whole organisation:
          kits, equipment and everything it takes to keep New Malden Little League playing.
        </p>

        <div className="mt-8 space-y-3">
          {STEPS.map((s) => (
            <div
              key={s.step}
              className="flex gap-4 rounded-xl border border-navy-950/10 bg-white p-4"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-navy-950 text-sm font-semibold text-white">
                {s.step}
              </span>
              <div>
                <h2 className="font-display text-base font-semibold">{s.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-navy-950/65">{s.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-gold/40 bg-gold/5 px-4 py-3 text-sm leading-relaxed text-navy-950/75">
          <strong className="font-semibold">No account details on this website.</strong> The form
          below collects contact details only — any payment is arranged directly with the league,
          offline.
        </div>

        <div className="mt-8 rounded-2xl border border-navy-950/10 bg-white p-6 md:p-8">
          <SponsorForm />
        </div>

        <p className="mt-6 text-sm text-navy-950/55">
          Prefer email? Write to us at{" "}
          <a href="mailto:website.nmll@gmail.com" className="underline underline-offset-2">
            website.nmll@gmail.com
          </a>
          .
        </p>
      </div>
    </div>
  );
}
