import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * NMLL 50th Anniversary Archive — Postgres schema (Drizzle ORM).
 *
 * One source of truth. Every archive record is entered once and can then be
 * pulled into programme pages, timeline spreads, sponsor pages and — after the
 * 2028 anniversary — the future public archive.
 *
 * Dialect: Postgres everywhere.
 *   - Local development: embedded Postgres file via PGlite (data/nmll.pglite)
 *   - Production (Vercel): Neon Postgres via DATABASE_URL
 *
 * VISIBILITY (safeguarding)
 * Every content record carries a visibility status, defaulting to admin_only:
 *   admin_only    — private to the admin system (default)
 *   programme     — designated for the 50th Anniversary Programme
 *   future_public — approved for the public archive AFTER the anniversary
 * Nothing is ever public automatically. The public website only ever reads
 * future_public rows.
 */

export type Visibility = "admin_only" | "programme" | "future_public";

export const VISIBILITIES: { value: Visibility; label: string }[] = [
  { value: "admin_only", label: "Admin Only" },
  { value: "programme", label: "Programme Only" },
  { value: "future_public", label: "Future Public Archive" },
];

/** Unix seconds (integer) — shared by every timestamp in the archive. */
const now = sql`floor(extract(epoch from now()))::int`;

const visibilityCol = () =>
  text("visibility").notNull().default("admin_only");

// ─── Timeline events ────────────────────────────────────────────────────────
export const timelineEvents = pgTable(
  "timeline_events",
  {
    id: serial("id").primaryKey(),
    year: integer("year").notNull(),
    month: integer("month"),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    decade: text("decade").notNull(),
    source: text("source").default(""),
    featured: boolean("featured").notNull().default(false),
    includeInProgramme: boolean("include_in_programme").notNull().default(false),
    visibility: visibilityCol(),
    createdAt: integer("created_at").notNull().default(now),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [index("timeline_year_idx").on(t.year), index("timeline_decade_idx").on(t.decade)],
);

// ─── Photos ─────────────────────────────────────────────────────────────────
export const photos = pgTable(
  "photos",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    // Legacy / original capture year. May be unknown.
    year: integer("year"),
    decade: text("decade").notNull().default(""),
    description: text("description").notNull().default(""),
    // Comma-separated free-tag list, indexed for search.
    tags: text("tags").notNull().default(""),
    // Comma-separated people names (and/or person ids "p:12").
    people: text("people").notNull().default(""),
    teams: text("teams").notNull().default(""),
    contributor: text("contributor").notNull().default(""),
    // Stored file path relative to /uploads.
    filepath: text("filepath").notNull().default(""),
    originalFilename: text("original_filename").default(""),
    mimeType: text("mime_type").default(""),
    featured: boolean("featured").notNull().default(false),
    includeInProgramme: boolean("include_in_programme").notNull().default(false),
    // Set when this picture was extracted from a submission during the
    // "Add to programme" review — deletion of that submission cascades here.
    sourceSubmissionId: integer("source_submission_id"),
    visibility: visibilityCol(),
    createdAt: integer("created_at").notNull().default(now),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [
    index("photos_decade_idx").on(t.decade),
    index("photos_year_idx").on(t.year),
    index("photos_programme_idx").on(t.includeInProgramme),
  ],
);

// ─── Documents (newspaper articles, scans, team sheets, programmes) ─────────
export const documents = pgTable(
  "documents",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    year: integer("year"),
    documentType: text("document_type").notNull().default("newspaper"),
    contributor: text("contributor").notNull().default(""),
    description: text("description").notNull().default(""),
    filepath: text("filepath").notNull().default(""),
    originalFilename: text("original_filename").default(""),
    mimeType: text("mime_type").default(""),
    includeInProgramme: boolean("include_in_programme").notNull().default(false),
    visibility: visibilityCol(),
    createdAt: integer("created_at").notNull().default(now),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [index("documents_type_idx").on(t.documentType), index("documents_year_idx").on(t.year)],
);

// ─── Stories / memories ─────────────────────────────────────────────────────
export const stories = pgTable(
  "stories",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    year: integer("year"),
    submittedBy: text("submitted_by").notNull().default(""),
    storyText: text("story_text").notNull().default(""),
    featured: boolean("featured").notNull().default(false),
    includeInProgramme: boolean("include_in_programme").notNull().default(false),
    visibility: visibilityCol(),
    createdAt: integer("created_at").notNull().default(now),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [index("stories_year_idx").on(t.year)],
);

// ─── People ─────────────────────────────────────────────────────────────────
export const people = pgTable(
  "people",
  {
    id: serial("id").primaryKey(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull().default(""),
    // Free text, e.g. "1978 – 1986"
    yearsInvolved: text("years_involved").notNull().default(""),
    // "Player", "Manager", "Coach", "Committee Member", "Volunteer", "Referee", "Sponsor"
    role: text("role").notNull().default("Player"),
    notes: text("notes").notNull().default(""),
    includeInProgramme: boolean("include_in_programme").notNull().default(false),
    // People records frequently name children — admin_only unless explicitly approved.
    visibility: visibilityCol(),
    createdAt: integer("created_at").notNull().default(now),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [index("people_role_idx").on(t.role), index("people_last_idx").on(t.lastName)],
);

// ─── Sponsors ───────────────────────────────────────────────────────────────
export const sponsors = pgTable(
  "sponsors",
  {
    id: serial("id").primaryKey(),
    businessName: text("business_name").notNull(),
    year: integer("year"),
    contactName: text("contact_name").notNull().default(""),
    email: text("email").notNull().default(""),
    phone: text("phone").notNull().default(""),
    sponsorshipPackage: text("sponsorship_package").notNull().default("Eighth-page advert"),
    amount: integer("amount").notNull().default(0), // pence
    paid: boolean("paid").notNull().default(false),
    advertReceived: boolean("advert_received").notNull().default(false),
    logo: text("logo").notNull().default(""),
    website: text("website").notNull().default(""),
    notes: text("notes").notNull().default(""),
    includeInProgramme: boolean("include_in_programme").notNull().default(false),
    // Public "current kit sponsors" section on /sponsors — the club's
    // explicit opt-in flag per sponsor (business name/logo/website only).
    currentKitSponsor: boolean("current_kit_sponsor").notNull().default(false),
    // Contact details live here — admin_only unless the club approves business-only publication.
    visibility: visibilityCol(),
    createdAt: integer("created_at").notNull().default(now),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [index("sponsors_package_idx").on(t.sponsorshipPackage)],
);

// ─── RSVP interest (Summer 2028 anniversary registrations) ───────────────────
/**
 * "Register your interest" entries from the Contact page — name, email, how
 * the person connects to NMLL, which era they were involved in and an optional
 * group-size estimate, so the league can plan the day (and know roughly how
 * much of everything is needed). Purpose-limited: used only for the 50th
 * Anniversary and related NMLL 50 updates. Admins can list, export and delete.
 */
export const rsvpInterest = pgTable("rsvp_interest", {
  id: serial("id").primaryKey(),
  /** Unique — sign-ups are idempotent (conflicts are silently ignored). */
  email: text("email").notNull().unique(),
  name: text("name").notNull().default(""),
  /** Comma-joined checkbox choices, e.g. "Former player, Referee". */
  connections: text("connections").notNull().default(""),
  /** Era involved: "1978–1989" … "2020–Present", or "" if skipped. */
  era: text("era").notNull().default(""),
  /** Estimated total people in this registration group; legacy rows may hold prior category labels. */
  groupSize: text("group_size").notNull().default(""),
  /** Explicit marketing consent (required at sign-up; stored with timestamp). */
  consent: integer("consent").notNull().default(0),
  createdAt: integer("created_at").notNull().default(now),
});

// ─── Sponsorship packages (admin reference; selected rows can be published) ──
/**
 * What each programme advert size offers and costs. Packages stay draft/private
 * until deliberately published by an admin. Benefits are one per line.
 */
export const sponsorshipPackages = pgTable("sponsorship_packages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  /** Price in pence — 0 means "not set" yet. */
  price: integer("price").notNull().default(0),
  benefits: text("benefits").notNull().default(""),
  /** 0 = private draft; 1 = displayed on the public Sponsors page. */
  published: integer("published").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at").notNull().default(now),
  updatedAt: integer("updated_at").notNull().default(now),
});

// ─── Videos (external links only — never files) ─────────────────────────────
/**
 * Videos are NOT stored in the database or hosted locally. Only the link is
 * kept (YouTube, Google Drive, OneDrive…). Playback happens on the provider.
 */
export const videos = pgTable(
  "videos",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    year: integer("year"),
    description: text("description").notNull().default(""),
    url: text("url").notNull().default(""),
    contributor: text("contributor").notNull().default(""),
    visibility: visibilityCol(),
    createdAt: integer("created_at").notNull().default(now),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [index("videos_year_idx").on(t.year)],
);

// ─── Contribution submissions (public intake → moderation queue) ────────────
/**
 * Everything submitted through the public Contribute page lands here first.
 * Nothing becomes an archive record (or anything public) until an admin
 * approves it — safeguarding requires moderation of every contribution.
 */
/** A file attached to a submission — the URL points at Vercel Blob storage. */
export type SubmissionFile = {
  url: string;
  originalFilename: string;
  mimeType: string;
  size: number;
};

export const submissions = pgTable(
  "submissions",
  {
    id: serial("id").primaryKey(),
    // photograph | programme-scan | team-sheet | story | memory | newspaper |
    // document | sponsor-info | video | contact
    type: text("type").notNull().default("document"),
    contributorName: text("contributor_name").notNull().default(""),
    email: text("email").notNull().default(""),
    // Phone — captured for sponsorship enquiries so the league can call back.
    phone: text("phone").notNull().default(""),
    year: integer("year"),
    title: text("title").notNull().default(""),
    description: text("description").notNull().default(""),
    // Uploaded file (photos, scans, articles…) — stored in uploads/submissions/.
    filePath: text("file_path").notNull().default(""),
    originalFilename: text("original_filename").default(""),
    mimeType: text("mime_type").default(""),
    // Every attached file (a submission can carry many). The three columns
    // above mirror the first file for legacy single-file readers.
    files: jsonb("files").$type<SubmissionFile[]>().notNull().default([]),
    // Videos: external link only (YouTube / Google Drive / OneDrive).
    videoUrl: text("video_url").notNull().default(""),
    // Contributor consents to their submission being used in online or
    // physical NMLL publications (anniversary programme, website, etc.).
    permissionGranted: boolean("permission_granted").notNull().default(false),
    // pending | approved | rejected
    status: text("status").notNull().default("pending"),
    reviewNotes: text("review_notes").notNull().default(""),
    // Set on approval: which archive table/record this became.
    resultEntity: text("result_entity").notNull().default(""),
    resultId: integer("result_id"),
    // The draft timeline event approval auto-created (null when approval
    // found an existing event or created none) — lets deletion cascade.
    timelineEventId: integer("timeline_event_id"),
    createdAt: integer("created_at").notNull().default(now),
    reviewedAt: integer("reviewed_at"),
    // Second review: set when an admin adds this contribution to the
    // programme (pictures + story, documents formatted to images first).
    programmeAddedAt: integer("programme_added_at"),
  },
  (t) => [
    index("submissions_status_idx").on(t.status),
    index("submissions_created_idx").on(t.createdAt),
  ],
);

// ─── Programme builder ──────────────────────────────────────────────────────
export const programmes = pgTable("programmes", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  year: integer("year").notNull().default(2028),
  edition: text("edition").notNull().default("50th Anniversary"),
  status: text("status").notNull().default("draft"), // draft | ready
  createdAt: integer("created_at").notNull().default(now),
  updatedAt: integer("updated_at").notNull().default(now),
});

export const programmePages = pgTable(
  "programme_pages",
  {
    id: serial("id").primaryKey(),
    programmeId: integer("programme_id")
      .notNull()
      .references(() => programmes.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    pageType: text("page_type").notNull().default("welcome"),
    title: text("title").notNull().default(""),
    subtitle: text("subtitle").notNull().default(""),
    // Which archive records power this page, e.g. { decade: "1970s" }
    generatedFrom: text("generated_from").notNull().default(""),
    showPageNumber: boolean("show_page_number").notNull().default(true),
    createdAt: integer("created_at").notNull().default(now),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [index("programme_pages_programme_idx").on(t.programmeId, t.position)],
);

export const programmeSections = pgTable(
  "programme_sections",
  {
    id: serial("id").primaryKey(),
    pageId: integer("page_id")
      .notNull()
      .references(() => programmePages.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    // Section kind, e.g. text | image | photo-grid | timeline | story | sponsor-list
    kind: text("kind").notNull(),
    // JSON payload, shape depends on kind (see src/lib/programme/sections.ts)
    data: text("data").notNull().default("{}"),
  },
  (t) => [index("programme_sections_page_idx").on(t.pageId, t.position)],
);

// ─── Website gallery (simple picture wall — NOT part of the archive) ────────
// Uploaded straight from /admin/gallery with no form: just pick files.
// Deliberately has no title/description/visibility — it is site content,
// not an archived record, and never feeds search or the programme.
export const galleryImages = pgTable("gallery_images", {
  id: serial("id").primaryKey(),
  // Blob URL or path relative to /uploads (see fileUrl).
  filepath: text("filepath").notNull().default(""),
  createdAt: integer("created_at").notNull().default(now),
});

// ─── Public site visit counter ──────────────────────────────────────────────
// One row per UTC day — page views of the public site only. No personal
// data, no cookies: a plain hit count for the admins' dashboard.
export const pageViews = pgTable("page_views", {
  day: text("day").primaryKey(), // YYYY-MM-DD (UTC)
  views: integer("views").notNull().default(0),
});

// ─── Media library (any uploaded file, linked to a record) ──────────────────
export const media = pgTable(
  "media",
  {
    id: serial("id").primaryKey(),
    filename: text("filename").notNull(),
    originalFilename: text("original_filename").notNull().default(""),
    mimeType: text("mime_type").notNull().default("application/octet-stream"),
    size: integer("size").notNull().default(0),
    kind: text("kind").notNull().default("image"), // image | document | video | other
    width: integer("width"),
    height: integer("height"),
    uploadedAt: integer("uploaded_at").notNull().default(now),
  },
  (t) => [uniqueIndex("media_filename_idx").on(t.filename)],
);

// ─── Activity log (so volunteers can see what changed) ──────────────────────
export const activity = pgTable(
  "activity",
  {
    id: serial("id").primaryKey(),
    action: text("action").notNull(), // created | updated | deleted | generated | exported | seeded
    entity: text("entity").notNull(), // photo | timeline | sponsor ...
    entityId: integer("entity_id"),
    label: text("label").notNull().default(""),
    createdAt: integer("created_at").notNull().default(now),
  },
  (t) => [index("activity_created_idx").on(t.createdAt)],
);

export type TimelineEventRow = typeof timelineEvents.$inferSelect;
export type PhotoRow = typeof photos.$inferSelect;
export type DocumentRow = typeof documents.$inferSelect;
export type StoryRow = typeof stories.$inferSelect;
export type PersonRow = typeof people.$inferSelect;
export type SponsorRow = typeof sponsors.$inferSelect;
export type VideoRow = typeof videos.$inferSelect;
export type SubmissionRow = typeof submissions.$inferSelect;
export type ProgrammeRow = typeof programmes.$inferSelect;
export type ProgrammePageRow = typeof programmePages.$inferSelect;
export type ProgrammeSectionRow = typeof programmeSections.$inferSelect;
export type GalleryImageRow = typeof galleryImages.$inferSelect;
export type PageViewRow = typeof pageViews.$inferSelect;
export type MediaRow = typeof media.$inferSelect;
export type ActivityRow = typeof activity.$inferSelect;
