import Image from "next/image";

/**
 * A very faint finals-day photograph used as a backing behind text. The
 * default uses the homepage feature image; pages can pass a distinct image
 * while keeping the treatment subtle enough for copy to stay legible.
 */
export function PhotoBacking({
  tone = "warm",
  opacity = 0.14,
  src = "/finals-day-presentation-soft.webp",
}: {
  tone?: "warm" | "white" | "dark";
  opacity?: number;
  src?: string;
}) {
  const overlay =
    tone === "dark"
      ? "bg-gradient-to-b from-navy-950/85 via-navy-950/70 to-navy-950/90"
      : tone === "white"
        ? "bg-gradient-to-b from-white/80 via-white/60 to-white/90"
        : "bg-gradient-to-b from-[#faf8f4]/80 via-[#faf8f4]/60 to-[#faf8f4]/90";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <Image
        src={src}
        alt=""
        fill
        sizes="100vw"
        className="object-cover"
        style={{ opacity }}
      />
      <div className={`absolute inset-0 ${overlay}`} />
    </div>
  );
}
