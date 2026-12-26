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
      <div className="relative mx-auto max-w-4xl px-5 py-12 sm:px-6 sm:py-16">
        <header className="mx-auto mb-8 max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/85 px-4 py-1.5 text-xs font-semibold tracking-[0.12em] text-navy-950 uppercase shadow-sm">
            <span className="size-1.5 rounded-full bg-gold" /> Summer 2028 · 50th Anniversary
          </span>
          <h1 className="mt-5 font-display text-4xl leading-tight font-semibold tracking-tight text-navy-950 sm:text-5xl">
            Be part of the celebration
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-navy-950/85">
            Register your interest in New Malden Little League&apos;s 50th anniversary. Your response helps us plan, and we&apos;ll let you know when the date is confirmed.
          </p>
        </header>
        <RsvpForm />
      </div>
    </div>
  );
}
