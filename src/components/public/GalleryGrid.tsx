"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import type { GalleryItem } from "@/lib/gallery";

/**
 * Dense gallery grid (wide tiles span 2×2, rows stay full) with a
 * click-to-zoom lightbox: arrows, Escape, backdrop click, counter.
 * Local paths use next/image; remote (blob) files fall back to <img>.
 */
export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [index, setIndex] = useState<number | null>(null);

  const close = useCallback(() => setIndex(null), []);
  const step = useCallback(
    (dir: number) =>
      setIndex((i) => (i === null ? null : (i + dir + items.length) % items.length)),
    [items.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [index, close, step]);

  const active = index === null ? null : items[index];

  return (
    <>
      <div className="grid grid-flow-row-dense grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {items.map((img, i) => {
          const remote = /^https?:\/\//.test(img.src);
          const orphan = i === items.length - 1 && items.length % 3 === 1;
          const tile = img.wide
            ? "absolute inset-0 h-full w-full rounded-xl object-cover"
            : `aspect-[4/3] w-full rounded-xl object-cover ${img.fit ?? ""}`;
          return (
            <button
              key={`${img.src}-${i}`}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`View image ${i + 1} of ${items.length}`}
              className={[
                "group relative block cursor-zoom-in overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
                img.wide ? "col-span-2 row-span-2" : "",
                orphan && !img.wide ? "md:col-start-2" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {remote ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  decoding="async"
                  className={tile}
                />
              ) : (
                <Image src={img.src} alt={img.alt} width={1400} height={933} className={tile} />
              )}
              <span className="pointer-events-none absolute inset-0 rounded-xl bg-navy-950/0 transition group-hover:bg-navy-950/15 group-focus-visible:bg-navy-950/15" />
            </button>
          );
        })}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4"
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label={`Image viewer — ${index! + 1} of ${items.length}`}
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/25"
          >
            <X className="size-6" />
          </button>
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                aria-label="Previous image"
                className="absolute left-3 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/25 md:left-6"
              >
                <ChevronLeft className="size-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                aria-label="Next image"
                className="absolute right-3 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/25 md:right-6"
              >
                <ChevronRight className="size-6" />
              </button>
            </>
          )}
          <figure
            className="flex max-h-full max-w-full flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.src}
              alt={active.alt}
              className="max-h-[78vh] w-auto max-w-full rounded-lg object-contain"
            />
            <figcaption className="mt-4 flex max-w-2xl flex-col items-center gap-1 text-center">
              {active.caption || active.alt ? (
                <p className="text-sm text-white/85">{active.caption || active.alt}</p>
              ) : null}
              <span className="flex items-center gap-1.5 text-xs text-white/50">
                <ZoomIn className="size-3.5" />
                {index! + 1} / {items.length}
              </span>
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
