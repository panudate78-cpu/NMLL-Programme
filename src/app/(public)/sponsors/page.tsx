import { publicPageMetadata } from "@/lib/public-metadata";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { sponsors, sponsorshipPackages } from "@/db/schema";
import { fileUrl } from "@/lib/file-url";
import { SponsorForm } from "@/components/public/SponsorForm";
import { PhotoBacking } from "@/components/public/PhotoBacking";

export const metadata = publicPageMetadata({
  title: "Sponsor the league",
  description:
    "Advertise in the New Malden Little League 50th Anniversary Programme. Choose from four advert sizes and premium cover placements.",
  path: "/sponsors",
});

const STEPS = [
  {
    step: "1",
    title: "Send your details",
    text: "Use the form below to tell us your company name, contact details and which advert size or cover position you are interested in.",
  },
  {
    step: "2",
    title: "We contact you",
    text: "Someone from the league will get in touch to discuss artwork, availability and deadlines, and answer any questions.",
  },
  {
    step: "3",
    title: "Arrange payment directly",
    text: "Payment is arranged directly with the league — the website never handles money and never stores account details.",
  },
];

export default async function SponsorsPage() {
  const db = await getDb();
  // Club opt-in only: the "Current kit sponsor" checkbox in
  // Archive → Sponsors decides who appears here. Business name, logo
  // and website only — never contact details.
  const kitSponsors = await db
    .select()
    .from(sponsors)
    .where(eq(sponsors.currentKitSponsor, true))
    .orderBy(sponsors.businessName);
  // Only packages deliberately published from Admin → Archive → Sponsors are public.
  const publishedPackages = (await db
    .select()
    .from(sponsorshipPackages)
    .where(eq(sponsorshipPackages.published, 1))
    .orderBy(sponsorshipPackages.sortOrder, sponsorshipPackages.name)).filter((p) => p.price > 0);

  return (
    <div className="relative overflow-hidden">
      <PhotoBacking src="/gallery/finals-day-12.webp" tone="warm" opacity={0.1} />
      <div className="relative mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-display text-3xl font-semibold">Sponsor the league</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-navy-950/70">
          Advertise in the official NMLL 50th Anniversary Programme and help us cover the cost
          of printing 300 A4 booklets. Choose the advert size that suits you; all advertisers will
          be mentioned in the programme and on the NMLL website.
        </p>

        {publishedPackages.length > 0 && (
          <section className="mt-8" aria-labelledby="advert-options-heading">
            <h2 id="advert-options-heading" className="font-display text-2xl font-semibold">
              Programme advertising
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-navy-950/65">
              Choose from four advert sizes, with premium inside-cover and back-cover positions.
              The price is for the space; every advertiser is also mentioned in the programme and on
              our website. Please supply print-ready artwork. We&apos;ll confirm exact specifications,
              cover availability and deadlines directly.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {publishedPackages.map((pkg) => (
                <article key={pkg.id} className="rounded-xl border border-navy-950/15 bg-white p-5">
                  <h3 className="font-display text-lg font-semibold">{pkg.name}</h3>
                  <p className="mt-1 text-2xl font-bold text-navy-950">
                    {(pkg.price / 100).toLocaleString("en-GB", {
                      style: "currency",
                      currency: "GBP",
                      maximumFractionDigits: 0,
                    })}
                  </p>
                  {pkg.benefits.trim() && (
                    <ul className="mt-3 space-y-1 text-sm text-navy-950/70">
                      {pkg.benefits
                        .split("\n")
                        .map((benefit) => benefit.trim())
                        .filter(Boolean)
                        .map((benefit) => <li key={benefit}>• {benefit}</li>)}
                    </ul>
                  )}
                </article>
              ))}
            </div>
            <a
              href="#sponsor-enquiry"
              className="mt-4 inline-flex rounded-lg bg-navy-950 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-900"
            >
              Ask about sponsorship
            </a>
          </section>
        )}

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

        {kitSponsors.length > 0 && (
          <section className="mt-10" aria-labelledby="kit-sponsors-heading">
            <h2 id="kit-sponsors-heading" className="font-display text-2xl font-semibold">
              Meet our current sponsors
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-navy-950/65">
              Local businesses who support New Malden Little League — thank you for keeping the
              league on the pitch.
            </p>
            <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {kitSponsors.map((s) => {
                const logo = fileUrl(s.logo);
                const body = (
                  <>
                    {logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={logo}
                        alt={s.businessName}
                        loading="lazy"
                        className="mx-auto max-h-14 w-auto max-w-full object-contain"
                      />
                    ) : null}
                    <span
                      className={
                        logo
                          ? "mt-3 block text-sm font-semibold text-navy-950"
                          : "font-display text-lg font-semibold text-navy-950"
                      }
                    >
                      {s.businessName}
                    </span>
                  </>
                );
                const cls =
                  "flex min-h-28 flex-col items-center justify-center rounded-xl border border-navy-950/10 bg-white px-4 py-5 text-center transition hover:border-gold/60 hover:shadow-sm";
                return (
                  <li key={s.id}>
                    {s.website ? (
                      <a
                        href={s.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Visit ${s.businessName}`}
                        className={cls}
                      >
                        {body}
                      </a>
                    ) : (
                      <div className={cls}>{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <div id="sponsor-enquiry" className="mt-8 scroll-mt-32 rounded-2xl border border-navy-950/10 bg-white p-6 md:p-8">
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
