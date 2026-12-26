import { publicPageMetadata } from "@/lib/public-metadata";
import { RsvpForm } from "@/components/public/RsvpForm";
import { EditorialHero } from "@/components/public/EditorialHero";

export const metadata = publicPageMetadata({
  title: "Register your interest",
  description:
    "Register for updates about the New Malden Little League 50th Anniversary celebration planned for summer 2028.",
  path: "/register",
});

export default function RegisterPage() {
  return (
    <div>
      <EditorialHero
        eyebrow="Summer 2028 · 50th Anniversary"
        title="Be part of the celebration"
        description="Register your interest in New Malden Little League’s 50th anniversary. Your response helps us plan, and we’ll let you know when the date is confirmed."
        image="/gallery/finals-day-02.webp"
      />
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
        <RsvpForm />
      </div>
    </div>
  );
}
