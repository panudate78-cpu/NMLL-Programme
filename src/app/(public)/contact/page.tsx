import type { Metadata } from "next";
import { ContactForm } from "@/components/public/ContactForm";
import { RsvpForm } from "@/components/public/RsvpForm";
import { PhotoBacking } from "@/components/public/PhotoBacking";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the New Malden Little League Archive project.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="relative overflow-hidden">
      <PhotoBacking tone="warm" opacity={0.12} />
      <div className="relative mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-display text-3xl font-semibold">Contact</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-navy-950/70">
          Questions about the project, a contribution you want to discuss, or a correction to
          anything we hold — send us a message and we will reply by email. If you are sending
          material, the Contribute page has the full submission form.
        </p>
        <div className="mt-8 rounded-2xl border border-navy-950/10 bg-white p-6 md:p-8">
          <ContactForm />
        </div>
        <div id="register" className="mt-6 scroll-mt-32">
          <RsvpForm />
        </div>
        <div className="mt-8 rounded-xl bg-navy-950/5 p-5 text-sm text-navy-950/70">
          <strong className="font-semibold">New Malden Little League</strong>
          <div className="mt-1">
            Email:{" "}
            <a href="mailto:website.nmll@gmail.com" className="font-medium underline underline-offset-2">
              website.nmll@gmail.com
            </a>
          </div>
          <div className="mt-1">Project website: nmllarchive.co.uk</div>
          <div className="mt-1">
            Safeguarding: names of children in material after July 2009, current player information
            or personal contact details are never published.
          </div>
        </div>
      </div>
    </div>
  );
}
