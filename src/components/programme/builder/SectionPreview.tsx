import type { ResolvedSection } from "@/lib/programme/resolve";
import type { TocEntry } from "@/lib/programme/sections";
import { ADVERT_SLOT_SIZES, type AdvertSlotSize } from "@/lib/programme/sections";
import { parseInlineText } from "@/lib/programme/inline-text";
import { cn } from "@/lib/utils";

/**
 * Screen preview of a programme content block. Mirrors the PDF renderer so
 * what the volunteer sees is what prints.
 */

export function SectionPreview({ section, tocItems = [] }: { section: ResolvedSection; tocItems?: TocEntry[] }) {
  const d = section.data as Record<string, unknown>;

  switch (section.kind) {
    case "text": {
      const body = String(d.body ?? "");
      const bodyLines = body.split("\n");
      const bodySize = Number(d.bodyFontSize ?? 9.5);
      const headingSize = Number(d.headingFontSize ?? 24);
      const leading = d.lineSpacing === "compact" ? 1.25 : d.lineSpacing === "relaxed" ? 1.8 : 1.55;
      return (
        <div className={cn("px-1", d.align === "center" && "text-center")}>
          {d.heading ? (
            <h3 className={cn("leading-tight font-semibold text-[#191713]", d.fontFamily === "serif" && "font-display")} style={{ fontSize: `${headingSize}px` }}>{String(d.heading)}</h3>
          ) : null}
          {d.subheading ? (
            <p className="mt-0.5 text-[9px] tracking-widest text-[#b8860b] uppercase">{String(d.subheading)}</p>
          ) : null}
          <div className="my-1.5 h-px bg-[#d9d4c8]" />
          <div className={cn(d.fontFamily === "serif" && "font-serif")}>
            {bodyLines.map((line, i) =>
              line.length === 0 ? (
                <div key={i} aria-hidden="true" style={{ height: `${bodySize * leading}px` }} />
              ) : (
                <p key={i} className="m-0 text-[#33302a]" style={{ fontSize: `${bodySize}px`, lineHeight: leading }}>
                  {parseInlineText(line).map((segment, j) => (
                    <span key={j} className={cn(segment.bold && "font-bold", segment.italic && "italic")}>
                      {segment.text}
                    </span>
                  ))}
                </p>
              ),
            )}
          </div>
        </div>
      );
    }

    case "quote":
      return (
        <div className="border-l-2 border-[#b8860b] bg-[#faf7f0] px-3 py-2.5">
          <p className="font-serif text-[11px] leading-snug text-[#16324f] italic">“{String(d.text)}”</p>
          <p className="mt-1 text-right text-[8px] text-[#6e6a61]">— {String(d.attribution)}</p>
        </div>
      );

    case "photo": {
      const photo = section.photos[0];
      return (
        <figure className={d.fullBleed === true ? "absolute inset-0" : undefined}>
          <div
            className={cn("flex items-center justify-center overflow-hidden", photo?.src ? "bg-transparent" : "bg-[#efede8]", d.fullBleed === true && "h-full w-full")}
            style={d.fullBleed === true ? undefined : { height: `${Number(d.height ?? 90)}mm` }}
          >
            {photo?.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photo.src}
                alt={photo.title}
                className={cn("size-full", d.fullBleed === true ? "object-cover" : d.fit === "contain" ? "object-contain" : "object-cover")}
              />
            ) : (
              <span className="text-[9px] text-muted-foreground">No photograph selected</span>
            )}
          </div>
          {(d.caption || photo?.caption) && (
            <figcaption className="mt-1 text-[8px] text-[#6e6a61] italic">
              {String(d.caption || photo?.caption)}
            </figcaption>
          )}
        </figure>
      );
    }

    case "photo-grid": {
      const items = section.photos.slice(0, 9);
      return (
        <div className="grid grid-cols-3 gap-1.5">
          {items.length === 0 && (
            <div className="col-span-3 p-4 text-center text-[9px] text-muted-foreground">
              No photographs selected
            </div>
          )}
          {items.map((p) => (
            <div key={p.id} className="aspect-[4/3] overflow-hidden bg-[#efede8]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt={p.title} className="size-full object-cover" />
            </div>
          ))}
        </div>
      );
    }

    case "timeline":
      return (
        <div className="divide-y divide-[#efece4]">
          {section.events.length === 0 && (
            <div className="p-3 text-center text-[9px] text-muted-foreground">No timeline events selected</div>
          )}
          {section.events.slice(0, 8).map((e) => (
            <div key={e.id} className="flex gap-2.5 py-1.5">
              <span className="w-10 shrink-0 font-display text-[11px] font-bold text-[#b8860b] tabular-nums">
                {e.year}
              </span>
              <span className="min-w-0">
                <span className="block text-[9.5px] font-semibold text-[#191713]">{e.title}</span>
                {d.showDescriptions !== false && e.description && (
                  <span className="block truncate text-[8px] text-[#6e6a61]">{e.description}</span>
                )}
              </span>
            </div>
          ))}
          {section.events.length > 8 && (
            <p className="py-1 text-center text-[8px] text-muted-foreground">+ {section.events.length - 8} more</p>
          )}
        </div>
      );

    case "decade-intro":
      return (
        <div className="bg-[#16324f] px-4 py-3.5 text-white">
          <p className="text-[8px] tracking-[0.3em] text-[#b8860b] uppercase">{String(d.decade)}</p>
          <p className="font-display text-lg font-semibold">{String(d.headline)}</p>
          <p className="mt-1 text-[9px] leading-relaxed text-white/75">{String(d.blurb)}</p>
        </div>
      );

    case "story":
      return (
        <div className="space-y-2.5">
          {section.stories.length === 0 && (
            <div className="p-3 text-center text-[9px] text-muted-foreground">No memories selected</div>
          )}
          {section.stories.slice(0, 3).map((s) => (
            <div key={s.id}>
              <p className="font-display text-[11px] font-semibold text-[#191713]">
                {s.title}
                {s.year ? <span className="text-[#b8860b]"> · {s.year}</span> : null}
              </p>
              <p className="mt-0.5 line-clamp-3 text-[8.5px] leading-relaxed text-[#4a4740]">{s.text}</p>
              {s.submittedBy && <p className="mt-0.5 text-[8px] text-[#6e6a61]">Shared by {s.submittedBy}</p>}
            </div>
          ))}
        </div>
      );

    case "people-list": {
      const cols = Number(d.columns ?? 3);
      const people = section.people.slice(0, 24);
      return (
        <div>
          {d.heading ? (
            <>
              <p className="font-display text-[12px] font-semibold text-[#191713]">{String(d.heading)}</p>
              <div className="my-1 h-px bg-[#d9d4c8]" />
            </>
          ) : null}
          {people.length === 0 ? (
            <p className="p-2 text-center text-[9px] text-muted-foreground">No people selected</p>
          ) : (
            <div className={cn("grid gap-x-3 gap-y-0.5", cols === 1 && "grid-cols-1", cols === 2 && "grid-cols-2", cols === 3 && "grid-cols-3")}>
              {people.map((p) => (
                <p key={p.id} className="truncate text-[9px] text-[#33302a]">
                  {p.name}
                  {d.showYears && p.years ? <span className="text-[#6e6a61]"> ({p.years})</span> : null}
                </p>
              ))}
            </div>
          )}
        </div>
      );
    }

    case "advert-slot": {
      const size = ADVERT_SLOT_SIZES[String(d.size ?? "eighth") as AdvertSlotSize] ?? ADVERT_SLOT_SIZES.eighth;
      return (
        <div
          className="flex max-w-full flex-col items-center justify-center border-2 border-dashed border-[#b8860b] bg-[#faf7f0] text-center"
          style={{ width: `${size.widthFraction * 100}%`, aspectRatio: String(size.aspectRatio) }}
        >
          <p className="font-display text-[10px] font-semibold text-[#16324f]">{size.label}</p>
          <p className="mt-0.5 text-[8px] text-[#6e6a61]">£{size.price} · reserved advert space</p>
          {d.advertiser ? <p className="mt-0.5 text-[8px] text-[#6e6a61]">{String(d.advertiser)}</p> : null}
        </div>
      );
    }

    case "sponsor-grid":
      return (
        <div>
          {d.heading ? (
            <>
              <p className="font-display text-[12px] font-semibold text-[#191713]">{String(d.heading)}</p>
              <div className="my-1 h-px bg-[#d9d4c8]" />
            </>
          ) : null}
          {section.sponsors.length === 0 ? (
            <p className="p-2 text-center text-[9px] text-muted-foreground">No sponsors selected</p>
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              {section.sponsors.slice(0, 8).map((s) => (
                <div key={s.id} className="flex min-h-14 flex-col justify-center border border-[#d9d4c8] bg-[#fffdf8] px-2 py-1.5">
                  <p className="text-[9.5px] font-bold text-[#191713]">{s.businessName}</p>
                  <p className="text-[7.5px] text-[#6e6a61]">{s.package} sponsor</p>
                </div>
              ))}
            </div>
          )}
        </div>
      );

    case "sponsor-list":
      return (
        <div>
          <p className="font-display text-[12px] font-semibold text-[#191713]">
            {String(d.heading ?? "With thanks to")}
          </p>
          <div className="my-1 h-px bg-[#d9d4c8]" />
          <p className="text-[9px] leading-relaxed text-[#33302a]">
            {section.sponsors.map((s) => s.businessName).join(" · ") || "No sponsors selected"}
          </p>
        </div>
      );

    case "stats":
      return (
        <div className="grid grid-cols-4 gap-1.5">
          {(d.items as { value: string; label: string }[] | undefined)?.map((it, i) => (
            <div key={i} className="rounded bg-[#faf7f0] px-2 py-1.5 text-center">
              <p className="font-display text-sm font-bold text-[#16324f]">{it.value}</p>
              <p className="text-[7px] tracking-wider text-[#6e6a61] uppercase">{it.label}</p>
            </div>
          ))}
        </div>
      );

    case "crest":
      return (
        <div className="flex flex-col items-center py-1">
          <div
            className={cn(
              "flex items-center justify-center rounded-full border-2",
              d.variant === "gold" ? "border-[#b8860b] text-[#b8860b]" : "border-[#16324f] text-[#16324f]",
            )}
            style={{ width: Number(d.size ?? 40), height: Number(d.size ?? 40) }}
          >
            <span className="font-display font-bold" style={{ fontSize: Number(d.size ?? 40) * 0.36 }}>
              50
            </span>
          </div>
          <p className="mt-1 text-[7.5px] tracking-widest text-[#6e6a61] uppercase">
            {String(d.caption || "New Malden Little League · 1978–2028")}
          </p>
        </div>
      );

    case "divider":
      return d.style === "band" ? (
        <div className="h-1.5 bg-[#16324f]" />
      ) : (
        <div className="flex flex-col items-center py-1">
          <div className="h-px w-14 bg-[#b8860b]" />
          <span className="text-[8px] text-[#b8860b]">◆</span>
          <div className="h-px w-14 bg-[#b8860b]" />
        </div>
      );

    case "toc":
      return (
        <div>
          <p className="font-display text-lg font-semibold text-[#191713]">{String(d.heading ?? "Contents")}</p>
          <div className="my-1.5 h-px bg-[#d9d4c8]" />
          {tocItems.length ? (
            <div className="space-y-1">
              {tocItems.map((item) => (
                <div key={`${item.pageNumber}-${item.title}`} className="flex items-baseline justify-between gap-3 border-b border-dotted border-[#d9d4c8] pb-0.5 text-[9px] text-[#33302a]">
                  <span>{item.title}</span>
                  <span className="shrink-0 tabular-nums text-[#6e6a61]">{item.pageNumber}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[9px] text-[#6e6a61]">Add named pages to build the contents list.</p>
          )}
        </div>
      );

    default:
      return <div className="p-2 text-[9px] text-muted-foreground">Unsupported block</div>;
  }
}
