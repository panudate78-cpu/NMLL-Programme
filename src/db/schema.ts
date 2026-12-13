import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

/**
 * NMLL 50th Anniversary Archive — SQLite schema (Drizzle ORM)
 *
 * One source of truth. Every archive record is entered once and can then be
 * pulled into programme pages, timeline spreads, sponsor pages and the
 * generated website content.
 */

const now = sql`(unixepoch())`;

// ─── Timeline events ────────────────────────────────────────────────────────
export const timelineEvents = sqliteTable(
  "timeline_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    year: integer("year").notNull(),
    month: integer("month"),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    decade: text("decade").notNull(),
    source: text("source").default(""),
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    includeInProgramme: integer("include_in_programme", { mode: "boolean" })
      .notNull()
      .default(false),
    createdAt: integer("created_at").notNull().default(now),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [index("timeline_year_idx").on(t.year), index("timeline_decade_idx").on(t.decade)],
);

// ─── Photos ─────────────────────────────────────────────────────────────────
export const photos = sqliteTable(
  "photos",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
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
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    includeInProgramme: integer("include_in_programme", { mode: "boolean" })
      .notNull()
      .default(false),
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
export const documents = sqliteTable(
  "documents",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    year: integer("year"),
    documentType: text("document_type").notNull().default("newspaper"),
    contributor: text("contributor").notNull().default(""),
    description: text("description").notNull().default(""),
    filepath: text("filepath").notNull().default(""),
    originalFilename: text("original_filename").default(""),
    mimeType: text("mime_type").default(""),
    includeInProgramme: integer("include_in_programme", { mode: "boolean" })
      .notNull()
      .default(false),
    createdAt: integer("created_at").notNull().default(now),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [index("documents_type_idx").on(t.documentType), index("documents_year_idx").on(t.year)],
);

// ─── Stories / memories ─────────────────────────────────────────────────────
export const stories = sqliteTable(
  "stories",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    year: integer("year"),
    submittedBy: text("submitted_by").notNull().default(""),
    storyText: text("story_text").notNull().default(""),
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    includeInProgramme: integer("include_in_programme", { mode: "boolean" })
      .notNull()
      .default(false),
    createdAt: integer("created_at").notNull().default(now),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [index("stories_year_idx").on(t.year)],
);

// ─── People ─────────────────────────────────────────────────────────────────
export const people = sqliteTable(
  "people",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull().default(""),
    // Free text, e.g. "1978 – 1986"
    yearsInvolved: text("years_involved").notNull().default(""),
    // "Player", "Manager", "Coach", "Committee Member", "Volunteer", "Referee", "Sponsor"
    role: text("role").notNull().default("Player"),
    notes: text("notes").notNull().default(""),
    includeInProgramme: integer("include_in_programme", { mode: "boolean" })
      .notNull()
      .default(false),
    createdAt: integer("created_at").notNull().default(now),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [
    index("people_role_idx").on(t.role),
    index("people_last_idx").on(t.lastName),
  ],
);

// ─── Sponsors ───────────────────────────────────────────────────────────────
export const sponsors = sqliteTable(
  "sponsors",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    businessName: text("business_name").notNull(),
    contactName: text("contact_name").notNull().default(""),
    email: text("email").notNull().default(""),
    phone: text("phone").notNull().default(""),
    sponsorshipPackage: text("sponsorship_package").notNull().default("Bronze"),
    amount: integer("amount").notNull().default(0), // pence
    paid: integer("paid", { mode: "boolean" }).notNull().default(false),
    advertReceived: integer("advert_received", { mode: "boolean" }).notNull().default(false),
    logo: text("logo").notNull().default(""),
    website: text("website").notNull().default(""),
    notes: text("notes").notNull().default(""),
    includeInProgramme: integer("include_in_programme", { mode: "boolean" })
      .notNull()
      .default(false),
    createdAt: integer("created_at").notNull().default(now),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [index("sponsors_package_idx").on(t.sponsorshipPackage)],
);

// ─── Programme builder ──────────────────────────────────────────────────────
export const programmes = sqliteTable("programmes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  year: integer("year").notNull().default(2028),
  edition: text("edition").notNull().default("50th Anniversary"),
  status: text("status").notNull().default("draft"), // draft | ready
  createdAt: integer("created_at").notNull().default(now),
  updatedAt: integer("updated_at").notNull().default(now),
});

export const programmePages = sqliteTable(
  "programme_pages",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    programmeId: integer("programme_id")
      .notNull()
      .references(() => programmes.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    pageType: text("page_type").notNull().default("welcome"),
    title: text("title").notNull().default(""),
    subtitle: text("subtitle").notNull().default(""),
    // Which archive records power this page, e.g. { decade: "1970s" }
    generatedFrom: text("generated_from").notNull().default(""),
    showPageNumber: integer("show_page_number", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at").notNull().default(now),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [index("programme_pages_programme_idx").on(t.programmeId, t.position)],
);

export const programmeSections = sqliteTable(
  "programme_sections",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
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

// ─── Media library (any uploaded file, linked to a record) ──────────────────
export const media = sqliteTable(
  "media",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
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
export const activity = sqliteTable(
  "activity",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    action: text("action").notNull(), // created | updated | deleted | generated | exported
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
export type ProgrammeRow = typeof programmes.$inferSelect;
export type ProgrammePageRow = typeof programmePages.$inferSelect;
export type ProgrammeSectionRow = typeof programmeSections.$inferSelect;
export type MediaRow = typeof media.$inferSelect;
export type ActivityRow = typeof activity.$inferSelect;
