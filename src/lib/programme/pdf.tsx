/* eslint-disable jsx-a11y/alt-text -- @react-pdf/renderer images are not DOM nodes */
import fs from "node:fs";
import path from "node:path";
import { Document, Image, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import sharp from "sharp";
import { ADVERT_SLOT_SIZES, pageTypeMeta, type AdvertSlotSection, type AdvertSlotSize, type TocEntry, type TocSection } from "./sections";
import { parseInlineText } from "./inline-text";
import type {
  CrestSection,
  DecadeIntroSection,
  DividerSection,
  PeopleListSection,
  PhotoGridSection,
  PhotoSection,
  QuoteSection,
  SponsorGridSection,
  SponsorListSection,
  StatsSection,
  StorySection,
  TextSection,
  TimelineSection,
} from "./sections";
import { UPLOAD_DIR } from "@/db";
import type { ResolvedPage, ResolvedPhoto } from "./resolve";
import type { ResolvedEvent, ResolvedPerson, ResolvedSponsor, ResolvedStory } from "./resolve";

/**
 * PDF EXPORT ENGINE — server side, no browser needed.
 *
 * Renders the exact same resolved archive content as the on-screen preview
 * into a print-ready A4 document via @react-pdf/renderer.
 */

const A4 = { width: 595.28, height: 841.89 };
const MARGIN = 46;
const CONTENT_WIDTH = A4.width - MARGIN * 2;

const INK = "#191713";
const MUTED = "#6e6a61";
const RULE = "#d9d4c8";
const GOLD = "#b8860b";
const NAVY = "#16324f";

const bodyFont = "Helvetica";
const display = "Times-Roman";
const displayBold = "Times-Bold";

const s = StyleSheet.create({
  page: { paddingTop: 40, paddingBottom: 46, paddingHorizontal: MARGIN, fontFamily: bodyFont, color: INK },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
    fontSize: 7,
    letterSpacing: 1.4,
    color: MUTED,
    textTransform: "uppercase",
  },
  footer: {
    position: "absolute",
    bottom: 22,
    left: MARGIN,
    right: MARGIN,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: MUTED,
  },
  h1: { fontFamily: displayBold, fontSize: 24, marginBottom: 6, color: INK },
  h2: { fontFamily: displayBold, fontSize: 16, marginTop: 12, marginBottom: 6, color: INK },
  kicker: {
    fontSize: 8,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: GOLD,
    marginBottom: 4,
    fontWeight: "bold",
  },
  paragraph: { fontSize: 10, lineHeight: 1.55, marginBottom: 7, color: INK },
  small: { fontSize: 8.5, color: MUTED, lineHeight: 1.4 },
  caption: { fontSize: 8, color: MUTED, marginTop: 4, fontStyle: "italic" },
  rule: { borderBottomWidth: 1, borderBottomColor: RULE, marginBottom: 10, marginTop: 4 },
  sectionGap: { height: 12 },
});

function toDataUri(rel: string): string {
  if (/^(data:|https?:)/.test(rel)) return rel;
  const clean = rel.replace(/^\/?api\/files\//, "");
  const abs = path.join(UPLOAD_DIR, clean);
  if (!abs.startsWith(UPLOAD_DIR) || !fs.existsSync(abs)) return "";
  const ext = path.extname(abs).toLowerCase();
  const mime =
    ext === ".png"
      ? "image/png"
      : ext === ".webp"
        ? "image/webp"
        : ext === ".gif"
          ? "image/gif"
          : ext === ".avif"
            ? "image/avif"
            : ext === ".heic" || ext === ".heif"
              ? "image/heic"
              : "image/jpeg";
  const buf = fs.readFileSync(abs);
  return `data:${mime};base64,${buf.toString("base64")}`;
}

function hydratePhoto(photo: ResolvedPhoto): ResolvedPhoto {
  return { ...photo, src: toDataUri(photo.src) };
}

async function preparePdfPhoto(photo: ResolvedPhoto): Promise<ResolvedPhoto> {
  const source = toDataUri(photo.src);
  if (!source) return { ...photo, src: "" };
  const dataUri = source.match(/^data:([^;]+);base64,(.+)$/);
  const mime = dataUri?.[1]?.toLowerCase();
  if (mime === "image/jpeg" || mime === "image/png") return { ...photo, src: source };

  let buffer: Buffer;
  if (dataUri) {
    buffer = Buffer.from(dataUri[2], "base64");
  } else {
    const response = await fetch(source);
    if (!response.ok) throw new Error(`Unable to fetch programme image (${response.status})`);
    buffer = Buffer.from(await response.arrayBuffer());
  }
  const jpeg = await sharp(buffer).jpeg({ quality: 92 }).toBuffer();
  return { ...photo, src: `data:image/jpeg;base64,${jpeg.toString("base64")}` };
}

// ─── Section renderers ──────────────────────────────────────────────────────

function TextBlock({ data }: { data: { heading: string; subheading?: string; body: string; align?: "left" | "center"; bodyFontSize?: number; headingFontSize?: number; fontFamily?: "sans" | "serif"; lineSpacing?: "compact" | "normal" | "relaxed"; dropCap?: boolean } }) {
  const body = data.body ?? "";
  const bodyLines = body.split("\n");
  const alignStyle = data.align === "center" ? { textAlign: "center" as const } : {};
  const bodyFontSize = Math.min(16, Math.max(8, data.bodyFontSize ?? 9.5));
  const headingFontSize = Math.min(32, Math.max(16, data.headingFontSize ?? 24));
  const lineHeight = data.lineSpacing === "compact" ? 1.25 : data.lineSpacing === "relaxed" ? 1.8 : 1.55;
  const fontFamily = data.fontFamily === "serif" ? display : bodyFont;
  return (
    <View style={{ marginBottom: 8 }}>
      {data.heading ? <Text style={[s.h1, { fontFamily: data.fontFamily === "serif" ? displayBold : bodyFont, fontSize: headingFontSize }]}>{data.heading}</Text> : null}
      {data.subheading ? <Text style={[s.kicker, { color: MUTED }]}>{data.subheading}</Text> : null}
      <View style={s.rule} />
      {bodyLines.map((line, i) =>
        line.length === 0 ? (
          <View key={i} style={{ height: bodyFontSize * lineHeight }} />
        ) : (
          <Text key={i} style={[s.paragraph, { fontFamily, fontSize: bodyFontSize, lineHeight, marginBottom: 0 }, alignStyle]}>
            {parseInlineText(line).map((segment, j) => (
              <Text key={j} style={{ fontWeight: segment.bold ? "bold" : "normal", fontStyle: segment.italic ? "italic" : "normal" }}>
                {segment.text}
              </Text>
            ))}
          </Text>
        ),
      )}
    </View>
  );
}

function QuoteBlock({ data }: { data: { text: string; attribution: string } }) {
  return (
    <View
      style={{
        borderLeftWidth: 3,
        borderLeftColor: GOLD,
        paddingLeft: 12,
        marginVertical: 10,
        backgroundColor: "#faf7f0",
        paddingVertical: 10,
        paddingRight: 10,
      }}
    >
      <Text style={{ fontFamily: display, fontSize: 14, fontStyle: "italic", lineHeight: 1.4, color: NAVY }}>
        “{data.text}”
      </Text>
      <Text style={[s.small, { marginTop: 6, textAlign: "right" }]}>— {data.attribution}</Text>
    </View>
  );
}

function PhotoBlock({ photos, data }: { photos: ResolvedPhoto[]; data: { caption?: string; credit?: string; height?: number; fit?: "cover" | "contain"; fullBleed?: boolean } }) {
  const photo = photos[0];
  // PhotoSection.height is stored and edited in millimetres; React PDF styles use points.
  const height = (data.height ?? 90) * (72 / 25.4);
  if (data.fullBleed) {
    return photo?.src ? <Image src={photo.src} style={{ position: "absolute", top: 0, left: 0, width: A4.width, height: A4.height, objectFit: "cover" }} /> : null;
  }
  if (!photo?.src) {
    return (
      <View style={{ height, backgroundColor: "#efede8", alignItems: "center", justifyContent: "center", marginBottom: 6 }}>
        <Text style={s.small}>No photograph selected</Text>
      </View>
    );
  }
  return (
    <View style={{ marginBottom: 8 }}>
      <Image src={photo.src} style={{ width: "100%", height, objectFit: data.fit ?? "cover" }} />
      {(data.caption || photo.caption) && <Text style={s.caption}>{data.caption || photo.caption}</Text>}
      {(data.credit || photo.credit) && <Text style={s.small}>Photo: {data.credit || photo.credit}</Text>}
    </View>
  );
}

function PhotoGridBlock({ photos, data }: { photos: ResolvedPhoto[]; data: { caption?: string } }) {
  const items = photos.filter((p) => p.src);
  if (!items.length)
    return (
      <View style={{ padding: 16, backgroundColor: "#faf9f6", borderWidth: 1, borderColor: RULE, marginBottom: 8 }}>
        <Text style={s.small}>No photographs selected for this gallery.</Text>
      </View>
    );
  const rows: ResolvedPhoto[][] = [];
  for (let i = 0; i < items.length; i += 3) rows.push(items.slice(i, i + 3));
  return (
    <View style={{ marginBottom: 8 }}>
      {rows.map((row, ri) => (
        <View key={ri} style={{ flexDirection: "row", gap: 6, marginBottom: 6 }}>
          {row.map((p) => (
            <View key={p.id} style={{ width: row.length === 1 ? "100%" : row.length === 2 ? "49%" : "32.6%" }}>
              <Image src={hydratePhoto(p).src} style={{ width: "100%", height: 84, objectFit: "cover" }} />
              <Text style={s.caption}>{p.title}</Text>
            </View>
          ))}
        </View>
      ))}
      {data.caption && <Text style={s.small}>{data.caption}</Text>}
    </View>
  );
}

function TimelineBlock({
  events,
  data,
}: {
  events: ResolvedEvent[];
  data: { showDescriptions?: boolean };
}) {
  if (!events.length)
    return (
      <View style={{ padding: 12, backgroundColor: "#faf9f6", borderWidth: 1, borderColor: RULE, marginBottom: 8 }}>
        <Text style={s.small}>No timeline events selected.</Text>
      </View>
    );
  return (
    <View style={{ marginBottom: 8 }}>
      {events.map((e) => (
        <View key={e.id} style={{ flexDirection: "row", marginBottom: 7, borderBottomWidth: 0.5, borderBottomColor: "#efece4", paddingBottom: 6 }}>
          <Text style={{ width: 52, fontFamily: displayBold, fontSize: 12, color: GOLD }}>{e.year}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 10.5, fontWeight: "bold", marginBottom: 2 }}>{e.title}</Text>
            {data.showDescriptions !== false && e.description ? (
              <Text style={[s.small, { fontSize: 9 }]}>{e.description}</Text>
            ) : null}
          </View>
        </View>
      ))}
    </View>
  );
}

function DecadeIntroBlock({ data }: { data: { decade: string; headline: string; blurb: string } }) {
  return (
    <View style={{ marginBottom: 12, backgroundColor: NAVY, padding: 16, borderRadius: 4 }}>
      <Text style={{ fontSize: 9, letterSpacing: 3, color: GOLD, textTransform: "uppercase", marginBottom: 4 }}>
        {data.decade}
      </Text>
      <Text style={{ fontFamily: displayBold, fontSize: 26, color: "#ffffff", marginBottom: 6 }}>{data.headline}</Text>
      <Text style={{ fontSize: 10, color: "#dfe6ee", lineHeight: 1.5 }}>{data.blurb}</Text>
    </View>
  );
}

function StoryBlock({ stories, data }: { stories: ResolvedStory[]; data: { limit?: number } }) {
  const items = stories.slice(0, data.limit ?? 3);
  if (!items.length)
    return (
      <View style={{ padding: 12, backgroundColor: "#faf9f6", borderWidth: 1, borderColor: RULE, marginBottom: 8 }}>
        <Text style={s.small}>No memories selected.</Text>
      </View>
    );
  return (
    <View style={{ marginBottom: 8 }}>
      {items.map((st) => (
        <View key={st.id} style={{ marginBottom: 10 }}>
          <Text style={{ fontFamily: displayBold, fontSize: 12, marginBottom: 3 }}>
            {st.title}
            {st.year ? <Text style={{ color: GOLD }}>  ·  {st.year}</Text> : null}
          </Text>
          {(st.text ?? "").split(/\n{2,}/).slice(0, 4).map((p, i) => (
            <Text key={i} style={[s.paragraph, { fontSize: 9.5, marginBottom: 4 }]}>
              {p}
            </Text>
          ))}
          {st.submittedBy && <Text style={s.small}>Shared by {st.submittedBy}</Text>}
        </View>
      ))}
    </View>
  );
}

function PeopleListBlock({ people, data }: { people: ResolvedPerson[]; data: { heading?: string; columns?: 1 | 2 | 3; showYears?: boolean } }) {
  const cols = data.columns ?? 3;
  const items = people.slice(0, 90);
  if (!items.length)
    return (
      <View style={{ padding: 12, backgroundColor: "#faf9f6", borderWidth: 1, borderColor: RULE, marginBottom: 8 }}>
        <Text style={s.small}>No people selected.</Text>
      </View>
    );
  const rows: ResolvedPerson[][] = [];
  for (let i = 0; i < items.length; i += cols) rows.push(items.slice(i, i + cols));
  return (
    <View style={{ marginBottom: 8 }}>
      {data.heading && <Text style={s.h2}>{data.heading}</Text>}
      <View style={s.rule} />
      {rows.map((row, ri) => (
        <View key={ri} style={{ flexDirection: "row", marginBottom: 4 }}>
          {row.map((p) => (
            <Text key={p.id} style={{ width: `${100 / cols}%`, fontSize: 9.5, marginBottom: 3 }}>
              {p.name}
              {data.showYears && p.years ? <Text style={{ color: MUTED }}>  ({p.years})</Text> : null}
            </Text>
          ))}
          {row.length < cols &&
            Array.from({ length: cols - row.length }).map((_, i) => (
              <Text key={`pad${i}`} style={{ width: `${100 / cols}%` }} />
            ))}
        </View>
      ))}
    </View>
  );
}

function SponsorGridBlock({ sponsors, data }: { sponsors: ResolvedSponsor[]; data: { heading?: string; limit?: number } }) {
  const items = sponsors.slice(0, data.limit ?? 12);
  if (!items.length)
    return (
      <View style={{ padding: 12, backgroundColor: "#faf9f6", borderWidth: 1, borderColor: RULE, marginBottom: 8 }}>
        <Text style={s.small}>No sponsors selected.</Text>
      </View>
    );
  const rows: ResolvedSponsor[][] = [];
  for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2));
  return (
    <View style={{ marginBottom: 8 }}>
      {data.heading && <Text style={s.h2}>{data.heading}</Text>}
      <View style={s.rule} />
      {rows.map((row, ri) => (
        <View key={ri} style={{ flexDirection: "row", gap: 8, marginBottom: 8 }}>
          {row.map((sp) => (
            <View
              key={sp.id}
              style={{
                width: "49%",
                borderWidth: 1,
                borderColor: RULE,
                padding: 10,
                backgroundColor: "#fffdf8",
                minHeight: 64,
              }}
            >
              {sp.logo ? (
                <Image src={toDataUri(sp.logo)} style={{ height: 30, maxWidth: 120, objectFit: "contain", marginBottom: 5 }} />
              ) : null}
              <Text style={{ fontSize: 11, fontWeight: "bold", marginBottom: 2 }}>{sp.businessName}</Text>
              <Text style={s.small}>{sp.package} sponsor</Text>
            </View>
          ))}
          {row.length === 1 && <View style={{ width: "49%" }} />}
        </View>
      ))}
    </View>
  );
}

function AdvertSlotBlock({ data }: { data: AdvertSlotSection["data"] }) {
  const option = ADVERT_SLOT_SIZES[data.size as AdvertSlotSize] ?? ADVERT_SLOT_SIZES.eighth;
  const width = CONTENT_WIDTH * option.widthFraction;
  const height = width / option.aspectRatio;
  return (
    <View
      style={{
        width,
        height,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: GOLD,
        borderStyle: "dashed",
        backgroundColor: "#faf7f0",
        alignItems: "center",
        justifyContent: "center",
        padding: 8,
      }}
    >
      <Text style={{ fontSize: 10, fontFamily: displayBold, color: NAVY }}>{option.label}</Text>
      <Text style={s.small}>{data.advertiser || "Advert artwork to be supplied"}</Text>
    </View>
  );
}

function SponsorListBlock({ sponsors, data }: { sponsors: ResolvedSponsor[]; data: { heading?: string } }) {
  if (!sponsors.length) return null;
  return (
    <View style={{ marginBottom: 8 }}>
      <Text style={s.h2}>{data.heading ?? "With thanks to"}</Text>
      <View style={s.rule} />
      <Text style={[s.paragraph, { fontSize: 10 }]}>
        {sponsors.map((sp) => sp.businessName).join("   ·   ")}
      </Text>
    </View>
  );
}

function StatsBlock({ data }: { data: { items: { value: string; label: string }[] } }) {
  if (!data.items?.length) return null;
  return (
    <View style={{ flexDirection: "row", gap: 8, marginVertical: 10 }}>
      {data.items.map((it, i) => (
        <View key={i} style={{ flex: 1, alignItems: "center", paddingVertical: 10, backgroundColor: "#faf7f0", borderRadius: 4 }}>
          <Text style={{ fontFamily: displayBold, fontSize: 22, color: NAVY }}>{it.value}</Text>
          <Text style={[s.small, { fontSize: 7.5, letterSpacing: 1, textTransform: "uppercase", marginTop: 2 }]}>
            {it.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

function CrestBlock({ data }: { data: { size?: number; caption?: string; variant?: string } }) {
  const size = data.size ?? 44;
  return (
    <View style={{ alignItems: "center", marginVertical: 8 }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: data.variant === "gold" ? GOLD : NAVY,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ fontFamily: displayBold, fontSize: size * 0.34, color: data.variant === "gold" ? GOLD : NAVY }}>
          50
        </Text>
      </View>
      <Text style={[s.small, { marginTop: 6, letterSpacing: 2, textTransform: "uppercase" }]}>
        {data.caption || "New Malden Little League · 1978–2028"}
      </Text>
    </View>
  );
}

function DividerBlock({ data }: { data: { style?: string } }) {
  if (data.style === "band")
    return <View style={{ height: 6, backgroundColor: NAVY, marginVertical: 10 }} />;
  return (
    <View style={{ alignItems: "center", marginVertical: 8 }}>
      <View style={{ width: 60, borderBottomWidth: 1, borderBottomColor: GOLD }} />
      <Text style={{ color: GOLD, fontSize: 10, marginTop: 3 }}>◆</Text>
      <View style={{ width: 60, borderBottomWidth: 1, borderBottomColor: GOLD }} />
    </View>
  );
}

function TocBlock({ data }: { data: TocSection["data"] }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={s.h1}>{data.heading || "Contents"}</Text>
      <View style={s.rule} />
      {(data.items ?? []).map((item, index) => (
        <View key={`${item.pageNumber}-${index}`} style={{ flexDirection: "row", alignItems: "flex-end", marginBottom: 5, borderBottomWidth: 0.5, borderBottomColor: RULE, paddingBottom: 3 }}>
          <Text style={{ flexGrow: 1, fontSize: 9.5, color: INK }}>{item.title}</Text>
          <Text style={{ width: 28, textAlign: "right", fontSize: 9.5, color: INK }}>{item.pageNumber}</Text>
        </View>
      ))}
    </View>
  );
}

// ─── Page assembly ──────────────────────────────────────────────────────────

function renderSection(section: ResolvedPage["sections"][number], key: number) {
  const photos = section.photos.map(hydratePhoto);
  switch (section.kind) {
    case "text":
      return <TextBlock key={key} data={section.data as TextSection["data"]} />;
    case "quote":
      return <QuoteBlock key={key} data={section.data as QuoteSection["data"]} />;
    case "photo":
      return <PhotoBlock key={key} photos={photos} data={section.data as PhotoSection["data"]} />;
    case "photo-grid":
      return <PhotoGridBlock key={key} photos={photos} data={section.data as PhotoGridSection["data"]} />;
    case "timeline":
      return <TimelineBlock key={key} events={section.events} data={section.data as TimelineSection["data"]} />;
    case "decade-intro":
      return <DecadeIntroBlock key={key} data={section.data as DecadeIntroSection["data"]} />;
    case "story":
      return <StoryBlock key={key} stories={section.stories} data={section.data as StorySection["data"]} />;
    case "people-list":
      return <PeopleListBlock key={key} people={section.people} data={section.data as PeopleListSection["data"]} />;
    case "sponsor-grid":
      return <SponsorGridBlock key={key} sponsors={section.sponsors} data={section.data as SponsorGridSection["data"]} />;
    case "sponsor-list":
      return <SponsorListBlock key={key} sponsors={section.sponsors} data={section.data as SponsorListSection["data"]} />;
    case "advert-slot":
      return <AdvertSlotBlock key={key} data={section.data as AdvertSlotSection["data"]} />;
    case "stats":
      return <StatsBlock key={key} data={section.data as StatsSection["data"]} />;
    case "crest":
      return <CrestBlock key={key} data={section.data as CrestSection["data"]} />;
    case "divider":
      return <DividerBlock key={key} data={section.data as DividerSection["data"]} />;
    case "toc":
      return <TocBlock key={key} data={section.data as TocSection["data"]} />;
    default:
      return null;
  }
}

export interface PdfMeta {
  title: string;
  subtitle: string;
  edition: string;
  year: number;
}

export async function renderProgrammePdf(pages: ResolvedPage[], meta: PdfMeta): Promise<Buffer> {
  const exportPages = await Promise.all(
    pages.map(async (page) => ({
      ...page,
      sections: await Promise.all(
        page.sections.map(async (section) => ({
          ...section,
          photos: await Promise.all(section.photos.map(preparePdfPhoto)),
        })),
      ),
    })),
  );
  const contentsItems: TocEntry[] = exportPages.flatMap((page, index) =>
    ["cover", "back-cover", "contents"].includes(page.pageType)
      ? []
      : [{ title: page.title.trim() || pageTypeMeta(page.pageType).label, pageNumber: index + 1 }],
  );
  const pagesWithContents = exportPages.map((page) => ({
    ...page,
    sections: page.sections.map((section) =>
      section.kind === "toc"
        ? { ...section, data: { ...section.data, items: contentsItems } }
        : section,
    ),
  }));
  const buffer = await renderToBuffer(
    <Document
      title={meta.title}
      author="New Malden Little League"
      subject={meta.edition}
      producer="NMLL Archive"
    >
      {pagesWithContents.map((p, index) => {
        const isCover = p.pageType === "cover";
        const isBack = p.pageType === "back-cover";
        const fullBleed = p.sections.some((section) => section.kind === "photo" && (section.data as PhotoSection["data"]).fullBleed === true);
        return (
          <Page key={p.id} size="A4" style={fullBleed ? { padding: 0, fontFamily: bodyFont, color: INK } : s.page} wrap>
            {!fullBleed && !isCover && !isBack && (
              <View style={s.header} fixed>
                <Text>{meta.title}</Text>
                <Text>{meta.edition}</Text>
              </View>
            )}

            {isCover && !fullBleed && (
              <View style={{ alignItems: "center", marginBottom: 16 }}>
                <Text style={{ fontSize: 9, letterSpacing: 4, color: GOLD, textTransform: "uppercase", marginBottom: 8 }}>
                  {meta.edition} · {meta.year}
                </Text>
                <Text style={{ fontFamily: displayBold, fontSize: 34, textAlign: "center", color: NAVY }}>
                  {meta.title}
                </Text>
                {meta.subtitle ? (
                  <Text style={{ fontSize: 11, color: MUTED, marginTop: 6, textAlign: "center" }}>{meta.subtitle}</Text>
                ) : null}
                <View style={{ width: 120, borderBottomWidth: 2, borderBottomColor: GOLD, marginTop: 12 }} />
              </View>
            )}

            <View style={{ flexGrow: 1 }}>
              {(fullBleed ? p.sections.filter((section) => section.kind === "photo" && (section.data as PhotoSection["data"]).fullBleed === true).slice(0, 1) : p.sections).map((section, i) => renderSection(section, i))}
            </View>

            {p.showPageNumber && !isCover && !isBack && (
              <View style={s.footer} fixed>
                <Text style={{ fontSize: 7, letterSpacing: 1.5, textTransform: "uppercase" }}>
                  New Malden Little League · Est. 1978
                </Text>
                <Text>{index + 1}</Text>
              </View>
            )}
            {isBack && (
              <View style={[s.footer, { justifyContent: "center" }]} fixed>
                <Text style={{ fontSize: 7, letterSpacing: 2, textTransform: "uppercase", color: MUTED }}>
                  New Malden Little League · Celebrating 50 years
                </Text>
              </View>
            )}
          </Page>
        );
      })}
    </Document>,
  );
  return Buffer.from(buffer);
}
