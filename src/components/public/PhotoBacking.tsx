import Image from "next/image";

/**
 * A very faint, heavily blurred finals-day photograph used as a backing
 * behind text. Real NMLL football material (same photo as the homepage
 * feature), kept subtle enough that copy stays fully legible.
 */
export function PhotoBacking({
  tone = "warm",
  opacity = 0.14,
}: {
  tone?: "warm" | "white" | "dark";
  opacity?: number;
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
        src="/finals-day-presentation-soft.webp"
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
