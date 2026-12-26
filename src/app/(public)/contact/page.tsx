import { publicPageMetadata } from "@/lib/public-metadata";
import { ContactForm } from "@/components/public/ContactForm";
import { EditorialHero } from "@/components/public/EditorialHero";

export const metadata = publicPageMetadata({
  title: "Contact",
  description: "Contact the New Malden Little League Archive about the project, a contribution or a correction.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div>
      <EditorialHero
        eyebrow="Get in touch"
        title="Contact the archive team"
        description="Questions about the project, a contribution or a correction? Send us a message and we’ll reply by email. If you’re sending material, our contribute page has the full submission form."
        image="/gallery/finals-day-06.webp"
      />
      <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-10 lg:px-12">
        <div className="rounded-2xl border border-navy-950/10 bg-white p-5 shadow-[0_12px_40px_rgba(13,31,51,0.08)] sm:p-8">
          <ContactForm />
        </div>
        <div className="h-fit rounded-2xl border border-navy-950/10 bg-white p-5 text-sm text-navy-950/75 shadow-sm sm:p-6">
          <strong className="font-semibold">New Malden Little League</strong>
          <div className="mt-1">
            Email:{" "}
            <a href="mailto:website.nmll@gmail.com" className="font-medium underline underline-offset-2">
              website.nmll@gmail.com
            </a>
          </div>
          <div className="mt-1">Project website: nmllarchive.co.uk</div>
        </div>
      </div>
    </div>
  );
}
