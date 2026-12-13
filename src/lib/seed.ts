import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";
import { ensureMigrated, getDb, UPLOAD_DIR } from "@/db";
import {
  documents,
  people,
  photos,
  programmes,
  sponsors,
  stories,
  timelineEvents,
} from "@/db/schema";
import { runGeneration } from "@/lib/programme/generate";

/**
 * Seeds the archive with the club's founding history so the system is usable
 * from the first minute. Only runs when the archive is completely empty —
 * volunteers' own data always wins.
 */

const PLACEHOLDER_COLORS: Record<string, [string, string]> = {
  "1970s": ["#243b53", "#486581"],
  "1980s": ["#3d5a80", "#98c1d9"],
  "1990s": ["#2f4858", "#86bbd8"],
  "2000s": ["#4a4e69", "#9a8c98"],
  "2010s": ["#1d3557", "#457b9d"],
  "2020s": ["#1b4332", "#52b788"],
};

function makePlaceholderPhoto(title: string, year: number, decade: string, index: number): string {
  const [c1, c2] = PLACEHOLDER_COLORS[decade] ?? ["#333333", "#777777"];
  const filename = `seed-${index}-${slug(title)}-${year}.png`;
  fs.mkdirSync(path.join(UPLOAD_DIR, "photos"), { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_DIR, "photos", filename), renderPlaceholderPng(c1, c2, index));
  return `photos/${filename}`;
}

// ── Minimal PNG encoder (no dependencies) ──────────────────────────────────

function crc32(buf: Buffer): number {
  return zlib.crc32(buf) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function hexToRgb(hex: string): [number, number, number] {
  const v = hex.replace("#", "");
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
}

/** Generates an abstract archival-looking gradient placeholder as a real PNG. */
function renderPlaceholderPng(c1Hex: string, c2Hex: string, seed: number): Buffer {
  const width = 640;
  const height = 448;
  const [r1, g1, b1] = hexToRgb(c1Hex);
  const [r2, g2, b2] = hexToRgb(c2Hex);

  const raw = Buffer.alloc((width * 3 + 1) * height);
  let off = 0;
  for (let y = 0; y < height; y++) {
    raw[off++] = 0; // filter: none
    const t = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      // diagonal gradient with soft banding + vignette for a photographic feel
      const band = Math.sin((u + t + seed * 0.13) * Math.PI * 3) * 0.06;
      const vig = 1 - 0.35 * Math.pow((u - 0.5) ** 2 + (t - 0.5) ** 2, 0.9);
      const k = Math.min(1, Math.max(0, u * 0.55 + t * 0.45 + band));
      const grain = (((x * 73856093) ^ (y * 19349663) ^ (seed * 83492791)) % 17) / 17 - 0.5;
      const shade = vig + grain * 0.05;
      raw[off++] = Math.min(255, Math.max(0, Math.round((r1 + (r2 - r1) * k) * shade)));
      raw[off++] = Math.min(255, Math.max(0, Math.round((g1 + (g2 - g1) * k) * shade)));
      raw[off++] = Math.min(255, Math.max(0, Math.round((b1 + (b2 - b1) * k) * shade)));
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 8 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function slug(v: string) {
  return v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 40);
}

interface SeedPhoto {
  title: string;
  year: number;
  description: string;
  contributor: string;
  tags: string;
  people?: string;
  teams?: string;
  featured?: boolean;
  inProgramme?: boolean;
}

const SEED_PHOTOS: SeedPhoto[] = [
  { title: "The very first line-up", year: 1978, description: "Six teams and a handful of parents on the opening day at the recreation ground.", contributor: "Peggy Doyle", tags: "founding, line-up, opening", teams: "All Stars, Rangers", featured: true, inProgramme: true },
  { title: "Opening day handshake", year: 1978, description: "Club founder Peggy Doyle welcomes the first managers.", contributor: "Peggy Doyle", tags: "founding, officials", people: "Peggy Doyle", inProgramme: true },
  { title: "Muddy boots, first season", year: 1979, description: "A wet Saturday morning on the far pitch.", contributor: "Alan Whitfield", tags: "match, weather", featured: false },
  { title: "Clubhouse opening", year: 1981, description: "The new clubhouse opened by the mayor, with the under-11s cutting the ribbon.", contributor: "Kingston Borough Gazette", tags: "clubhouse, ceremony", inProgramme: true },
  { title: "County cup semi-final squad", year: 1983, description: "The first side to reach a county semi-final.", contributor: "Tony Beale", tags: "cup, team-sheet", teams: "Rangers", featured: true, inProgramme: true },
  { title: "Tournament day crowds", year: 1985, description: "Annual summer tournament — sixteen teams and a tombola.", contributor: "Peggy Doyle", tags: "tournament, crowd", inProgramme: true },
  { title: "Presentation evening", year: 1987, description: "Golden boot awards at the Coach & Horses.", contributor: "Derek Chan", tags: "awards, social" },
  { title: "Under-12s, unbeaten season", year: 1991, description: "One defeat all season — and they still talk about it.", contributor: "Sarah Kemp", tags: "team, unbeaten", teams: "Under-12s", featured: true, inProgramme: true },
  { title: "The 1992 final", year: 1992, description: "A last-minute winner in the league final.", contributor: "Sarah Kemp", tags: "final, match", featured: true, inProgramme: true },
  { title: "New kit day", year: 1996, description: "Sponsored kits arrive — the first gold trim.", contributor: "Elm Road Garage", tags: "kit, sponsor" },
  { title: "Twenty years on", year: 1998, description: "Anniversary tournament with founding members back on the pitch.", contributor: "Alan Whitfield", tags: "anniversary, tournament", inProgramme: true },
  { title: "Volunteers putting up the gazebo", year: 2003, description: "Every tournament starts with the gazebo.", contributor: "Joanne Miller", tags: "volunteers, tournament", inProgramme: true },
  { title: "One thousand players", year: 2010, description: "The thousandth registered player signs on at the clubhouse.", contributor: "Club archive", tags: "milestone, registration", featured: true, inProgramme: true },
  { title: "Girls' section relaunch", year: 2013, description: "Two new girls' teams start the season.", contributor: "Sarah Kemp", tags: "girls, teams", inProgramme: true },
  { title: "Return to play", year: 2021, description: "First match after the suspended seasons.", contributor: "Joanne Miller", tags: "covid, return", featured: true, inProgramme: true },
  { title: "Archive launch day", year: 2025, description: "Photographs and programmes spread across the clubhouse tables as the 50-year archive project begins.", contributor: "Archive team", tags: "archive, 50th", featured: true, inProgramme: true },
];

interface SeedEvent {
  year: number;
  month?: number;
  title: string;
  description: string;
  source?: string;
  featured?: boolean;
  inProgramme?: boolean;
}

const SEED_EVENTS: SeedEvent[] = [
  { year: 1978, month: 9, title: "New Malden Little League founded", description: "Six teams sign up for the first season on the recreation ground. Peggy Doyle becomes the first chair.", source: "Club minute book, 1978", featured: true, inProgramme: true },
  { year: 1979, month: 5, title: "First end-of-season tournament", description: "A one-day tournament with a borrowed gazebo and a raffle raises £41 for kit.", source: "Founder's notebook", inProgramme: true },
  { year: 1981, month: 4, title: "Clubhouse opens", description: "The league moves into its own clubhouse after two years of fundraising.", source: "Kingston Borough Gazette", featured: true, inProgramme: true },
  { year: 1983, month: 6, title: "First county cup run", description: "Rangers reach the county semi-final — the club's first taste of knockout football.", source: "Match programme, 1983", inProgramme: true },
  { year: 1985, month: 7, title: "Tournament grows to sixteen teams", description: "The summer tournament becomes a fixture in the local calendar.", source: "Tournament flyer", inProgramme: true },
  { year: 1988, month: 9, title: "Ten years of football", description: "A decade in which the league grew from six teams to fourteen.", source: "Club records", inProgramme: true },
  { year: 1992, month: 5, title: "The final", description: "A last-minute winner seals the league final — still the most replayed story in club history.", source: "Sarah Kemp's memoir", featured: true, inProgramme: true },
  { year: 1996, month: 8, title: "First shirt sponsorship", description: "Elm Road Garage sponsors the kit, beginning a sponsorship tradition that still runs today.", source: "Sponsor file", inProgramme: true },
  { year: 1998, month: 9, title: "Twentieth anniversary tournament", description: "Founding players return for a legends match.", source: "Club archive", inProgramme: true },
  { year: 2004, month: 1, title: "Charitable status confirmed", description: "The league becomes a registered charity, formalising its community roots.", source: "Charity Commission", inProgramme: true },
  { year: 2010, month: 9, title: "One thousand players registered", description: "A milestone marked with a special anniversary shirt.", source: "Registration records", featured: true, inProgramme: true },
  { year: 2013, month: 4, title: "Girls' section relaunched", description: "Two new girls' teams join the league after a ten-year gap.", source: "Committee minutes", inProgramme: true },
  { year: 2016, month: 7, title: "Clubhouse refurbishment", description: "Volunteers spend the summer rebuilding the changing rooms.", source: "Club newsletter", inProgramme: true },
  { year: 2018, month: 9, title: "Forty years of New Malden Little League", description: "Four decades celebrated with a birthday tournament and an open day.", source: "Club archive", inProgramme: true },
  { year: 2020, month: 3, title: "Season suspended", description: "Football stops — but the club keeps going with doorstep deliveries of activity packs.", source: "Club newsletter, 2020", inProgramme: true },
  { year: 2021, month: 4, title: "Return to play", description: "Teams take the pitch again after the suspended seasons.", source: "Club records", inProgramme: true },
  { year: 2023, month: 7, title: "Record tournament entries", description: "Twenty-eight teams enter the summer tournament.", source: "Tournament records", inProgramme: true },
  { year: 2025, month: 2, title: "50-year archive project launches", description: "The club begins collecting photographs, programmes and memories for the anniversary.", source: "Committee minutes, 2025", featured: true, inProgramme: true },
  { year: 2026, month: 9, title: "Anniversary programme takes shape", description: "Two years of collecting turns into a programme generated from the archive itself.", source: "This system", inProgramme: true },
];

const SEED_STORIES = [
  { title: "My first match, 1979", year: 1979, submittedBy: "Alan Whitfield", storyText: "I was nine and I had never played in goal before. They handed me the gloves ten minutes before kick-off and told me to stand near the big white posts.\n\nWe lost 4–2 but I saved a penalty and I have never let anyone forget it. My mother still has the team photograph somewhere — everyone is soaking wet and grinning.", featured: true, inProgramme: true },
  { title: "The 1992 final", year: 1992, submittedBy: "Sarah Kemp", storyText: "We were one goal down with two minutes left. I remember thinking: not again, not this year.\n\nThen the ball broke to me on the edge of the box and it just flew in. The noise from the touchline — parents, kit bags, the whole lot — is something I can still hear.", featured: true, inProgramme: true },
  { title: "Twenty-six years of Saturdays", year: 2004, submittedBy: "Joanne Miller", storyText: "I started helping because my son's manager was short of a parent on the line. I ended up running the gazebo, the raffle and eventually the refreshment stall.\n\nThe best part is watching children who once played come back with their own children.", featured: false, inProgramme: true },
  { title: "Founding days", year: 1978, submittedBy: "Peggy Doyle", storyText: "There was no clubhouse, no kit and no money. We had six teams, a borrowed flag and a list of rules written on the back of an envelope.\n\nWhat we did have was a place for children to play football every Saturday, and that turned out to be enough to last fifty years.", featured: true, inProgramme: true },
  { title: "The rainiest tournament ever", year: 1997, submittedBy: "Derek Chan", storyText: "It rained from eight in the morning until four in the afternoon. The referee's whistles kept jamming with grit and the tombola tickets turned to pulp.\n\nTwenty-eight years later, people still bring it up. We gave every player a certificate that said 'Completed in difficult conditions'.", featured: false, inProgramme: true },
  { title: "From player to coach", year: 2013, submittedBy: "Marcus Ellery", storyText: "I played here from 1996 to 2004, then came back to coach the under-13s.\n\nThe pitches are better, the whistles are louder, but the Saturday morning feeling is exactly the same — cold hands, hot flask, everyone shouting at the ref.", featured: false, inProgramme: true },
  { title: "Goalkeeping in the snow", year: 1986, submittedBy: "Brian Nuttall", storyText: "One January the snow was so deep we could only play a half-size pitch. We dragged the marking posts out anyway and played for an hour before anyone noticed the ball had gone under a bush.", featured: false },
  { title: "The bus to the county cup", year: 1983, submittedBy: "Tony Beale", storyText: "We hired a coach for the semi-final and half the squad arrived carrying sandwiches in carrier bags. We lost on penalties but the singing on the way home was better than any win I have had since.", featured: false, inProgramme: true },
];

const SEED_PEOPLE: [string, string, string, string, boolean][] = [
  ["Peggy", "Doyle", "1978 – 1995", "Committee Member", true],
  ["Alan", "Whitfield", "1978 – 1986", "Player", true],
  ["Tony", "Beale", "1982 – 1991", "Manager", true],
  ["Sarah", "Kemp", "1988 – 1996", "Player", true],
  ["Sarah", "Kemp", "2004 – present", "Coach", true],
  ["Derek", "Chan", "1990 – present", "Referee", true],
  ["Joanne", "Miller", "2001 – present", "Volunteer", true],
  ["Brian", "Nuttall", "1984 – 1990", "Player", false],
  ["Marcus", "Ellery", "1996 – 2004", "Player", true],
  ["Marcus", "Ellery", "2016 – present", "Coach", false],
  ["Rita", "Sandhu", "1998 – present", "Committee Member", true],
  ["Ken", "Adler", "1978 – 1983", "Coach", false],
  ["Helen", "Osei", "2013 – present", "Volunteer", true],
  ["Paul", "Grieve", "2008 – present", "Referee", false],
  ["Dawn", "Petrie", "2010 – present", "Manager", true],
];

const SEED_SPONSORS: [string, string, string, string, number, boolean, boolean, boolean][] = [
  ["Elm Road Garage", "Ravi Chandra", "ravi@elmroadgarage.co.uk", "Gold", 50000, true, true, true],
  ["Coach & Horses Pub", "Mary Fletcher", "mary@coachandhorses-nm.co.uk", "Gold", 50000, true, true, true],
  ["Brew & Bean Coffee", "Tom Ayling", "hello@brewandbean.co.uk", "Silver", 25000, true, true, true],
  ["New Malden Hardware", "Sukh Gill", "", "Silver", 25000, true, false, true],
  ["Thames Side Dental", "Dr Anna Cole", "reception@thamesdental.co.uk", "Silver", 25000, false, false, true],
  ["Fairlawn Veterinary", "Kate Marsh", "info@fairlawnvets.co.uk", "Bronze", 10000, true, true, true],
  ["Malden Motor Works", "Gary Doyle", "", "Bronze", 10000, false, false, false],
  ["The Blue Teapot Café", "Lena Petrova", "", "Bronze", 10000, true, true, true],
  ["Kingsmeadow Physio", "Sam Iqbal", "clinic@kingsmeadowphysio.co.uk", "Gold", 50000, true, false, true],
  ["Wimbledon Tyres", "Joe Barnes", "", "Partner", 0, true, true, false],
];

const SEED_DOCUMENTS: [string, number, string, string, string][] = [
  ["Opening day programme, 1978", 1978, "programme", "Peggy Doyle", "The very first printed fixture card, typed and duplicated at the local print shop."],
  ["League celebrates ten years — Gazette cuttings", 1988, "newspaper", "Kingston Borough Gazette", "Two-page spread on a decade of junior football in New Malden."],
  ["Team sheet — county semi-final, 1983", 1983, "team-sheet", "Tony Beale", "Handwritten line-up with positions and substitutes."],
  ["Sponsor file, 1996 season", 1996, "sponsor-info", "Club archive", "First sponsorship agreements including Elm Road Garage."],
  ["Volunteer rota, summer tournament 2003", 2003, "volunteer-info", "Joanne Miller", "Stall, gazebo, first-aid and parking duties by name."],
  ["Rules written on an envelope, 1978", 1978, "other", "Peggy Doyle", "The original rules of the league — ink smudges included."],
];

async function ensureSeededInternal(): Promise<boolean> {
  await ensureMigrated();
  const db = await getDb();
  const existing = await db.select({ n: timelineEvents.id }).from(timelineEvents).limit(1);
  if (existing.length > 0) return false;

  const now = Math.floor(Date.now() / 1000);

  // Timeline
  await db.insert(timelineEvents)
    .values(
      SEED_EVENTS.map((e) => ({
        year: e.year,
        month: e.month ?? null,
        title: e.title,
        description: e.description,
        decade: `${Math.floor(e.year / 10) * 10}s`,
        source: e.source ?? "",
        featured: e.featured ?? false,
        includeInProgramme: e.inProgramme ?? false,
      })),
    );

  // Photos (with generated archive placeholders)
  await db.insert(photos)
    .values(
      SEED_PHOTOS.map((p, i) => {
        const decade = `${Math.floor(p.year / 10) * 10}s`;
        const filepath = makePlaceholderPhoto(p.title, p.year, decade, i);
        return {
          title: p.title,
          year: p.year,
          decade,
          description: p.description,
          tags: p.tags,
          people: p.people ?? "",
          teams: p.teams ?? "",
          contributor: p.contributor,
          filepath,
          originalFilename: path.basename(filepath),
          mimeType: "image/png",
          featured: p.featured ?? false,
          includeInProgramme: p.inProgramme ?? false,
        };
      }),
    );

  // Stories
  await db.insert(stories)
    .values(
      SEED_STORIES.map((s) => ({
        title: s.title,
        year: s.year,
        submittedBy: s.submittedBy,
        storyText: s.storyText,
        featured: s.featured,
        includeInProgramme: s.inProgramme,
      })),
    );

  // People
  await db.insert(people)
    .values(
      SEED_PEOPLE.map(([firstName, lastName, yearsInvolved, role, inP]) => ({
        firstName,
        lastName,
        yearsInvolved,
        role,
        notes: "",
        includeInProgramme: inP,
      })),
    );

  // Sponsors
  await db.insert(sponsors)
    .values(
      SEED_SPONSORS.map(([businessName, contactName, email, pkg, amount, paid, advert, inP]) => ({
        businessName,
        contactName,
        email,
        phone: "",
        sponsorshipPackage: pkg,
        amount,
        paid,
        advertReceived: advert,
        logo: "",
        website: "",
        notes: "",
        includeInProgramme: inP,
      })),
    );

  // Documents
  await db.insert(documents)
    .values(
      SEED_DOCUMENTS.map(([title, year, documentType, contributor, description]) => ({
        title,
        year,
        documentType,
        contributor,
        description,
        filepath: "",
        includeInProgramme: false,
      })),
    );

  // A fully generated example programme so the builder is never empty.
  const programme = (await db
    .insert(programmes)
    .values({
      title: "New Malden Little League — 50 Years",
      subtitle: "The official anniversary programme, generated from the club archive",
      year: 2028,
      edition: "50th Anniversary",
      status: "draft",
      createdAt: now,
      updatedAt: now,
    })
    .returning())[0];

  await runGeneration(programme.id, { kind: "full" });

  return true;
}

let seeded: Promise<boolean> | null = null;

/** Idempotent: resolves true when this call performed the initial seed. */
export function ensureSeeded(): Promise<boolean> {
  if (!seeded) {
    seeded = ensureSeededInternal().catch((e) => {
      console.error("Seed failed", e);
      seeded = Promise.resolve(false);
      return false;
    });
  }
  return seeded;
}
