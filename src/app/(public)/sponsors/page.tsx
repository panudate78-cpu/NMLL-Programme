import { publicPageMetadata } from "@/lib/public-metadata";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { sponsors, sponsorshipPackages } from "@/db/schema";
import { fileUrl } from "@/lib/file-url";
import { SponsorForm } from "@/components/public/SponsorForm";
import { EditorialHero } from "@/components/public/EditorialHero";

export const metadata = publicPageMetadata({
  title: "Sponsor the league",
  description:
    "Advertise in the New Malden Little League 50th Anniversary Programme. Choose from four advert sizes and premium cover placements.",
  path: "/sponsors",
});

function AdvertSizeDiagram({ name }: { name: string }) {
  const normalized = name.toLowerCase();
  let size: { label: string; width: string; height: string } | null = null;
  if (normalized.includes("eighth")) size = { label: "Eighth-page area on A4", width: "50%", height: "25%" };
  else if (normalized.includes("quarter")) size = { label: "Quarter-page area on A4", width: "50%", height: "50%" };
  else if (normalized.includes("half")) size = { label: "Half-page area on A4", width: "100%", height: "50%" };
  else if (normalized.includes("full") || normalized.includes("cover")) {
    size = { label: `${name} area on A4`, width: "100%", height: "100%" };
  }
  if (!size) return null;

  return (
    <div className="w-16 shrink-0">
      <div className="mb-1 text-center text-[9px] font-semibold tracking-wide text-navy-950/55">A4</div>
      <div role="img" aria-label={size.label} className="relative aspect-[210/297] overflow-hidden border border-navy-950/40 bg-white shadow-sm">
        <div
          className="absolute top-0 left-0 border border-gold bg-gold/55"
          style={{ width: size.width, height: size.height }}
        />
        <div aria-hidden className="absolute inset-x-0 top-1/4 border-t border-dashed border-navy-950/15" />
        <div aria-hidden className="absolute inset-x-0 top-1/2 border-t border-dashed border-navy-950/15" />
        <div aria-hidden className="absolute inset-x-0 top-3/4 border-t border-dashed border-navy-950/15" />
        <div aria-hidden className="absolute inset-y-0 left-1/2 border-l border-dashed border-navy-950/15" />
      </div>
    </div>
  );
}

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
    title: "Confirm your advert",
    text: "We’ll confirm your chosen advert space, artwork requirements and next steps with you.",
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
    <div>
      <EditorialHero
        eyebrow="Support local football"
        title="Put your business in the programme"
        description="Help celebrate fifty years of New Malden Little League. Advertisers choose the size of their space; all advertisers are recognised in the programme and on our website."
        image="/gallery/finals-day-12.webp"
      />
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
        {publishedPackages.length > 0 && (
          <section className="mt-0" aria-labelledby="advert-options-heading">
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
                <article key={pkg.id} className="flex items-start gap-4 rounded-xl border border-navy-950/15 bg-white p-5">
                  <AdvertSizeDiagram name={pkg.name} />
                  <div className="min-w-0 flex-1">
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
                  </div>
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
