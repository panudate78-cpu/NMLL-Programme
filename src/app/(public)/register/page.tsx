import { publicPageMetadata } from "@/lib/public-metadata";
import { RsvpForm } from "@/components/public/RsvpForm";
import { PhotoBacking } from "@/components/public/PhotoBacking";

export const metadata = publicPageMetadata({
  title: "Register your interest",
  description:
    "Register for updates about the New Malden Little League 50th Anniversary celebration planned for summer 2028.",
  path: "/register",
});

export default function RegisterPage() {
  return (
    <div className="relative overflow-hidden">
      <PhotoBacking tone="warm" opacity={0.12} />
      <div className="relative mx-auto max-w-3xl px-6 py-16">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-gold-foreground">
          Summer 2028 · 50th Anniversary
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold">Register your interest</h1>
        <p className="mt-3 mb-8 max-w-2xl text-[15px] leading-relaxed text-navy-950/70">
          Let us know you&apos;d like to hear about the celebration. Your details help us plan the
          day, and we&apos;ll email you when the date is confirmed.
        </p>
        <RsvpForm />
      </div>
    </div>
  );
}
