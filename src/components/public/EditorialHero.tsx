import Image from "next/image";

/** Shared, photo-led page intro that gives public sections a consistent branded opening. */
export function EditorialHero({
  eyebrow,
  title,
  description,
  image = "/finals-day-presentation.webp",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  image?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-950 text-white">
      <Image src={image} alt="" fill sizes="100vw" className="-z-20 object-cover object-center" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/95 via-navy-950/85 to-navy-950/65" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-gold via-[#e5c45f] to-transparent" />
      <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-[#e5c45f] uppercase sm:text-sm">
          <span className="h-px w-7 bg-gold" /> {eyebrow}
        </p>
        <h1 className="mt-4 max-w-[18ch] font-display text-4xl leading-[1.08] font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {description && <p className="mt-5 max-w-3xl text-base leading-7 text-white/80 sm:text-lg sm:leading-8">{description}</p>}
      </div>
    </section>
  );
}
