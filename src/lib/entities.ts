import type { LucideIcon } from "lucide-react";
import {
  Camera,
  FileText,
  Gem,
  HeartHandshake,
  ScrollText,
  Ticket,
  UserSquare2,
  Video,
} from "lucide-react";

/**
 * Schema-driven archive entity configuration.
 *
 * Each archive collection is described once — its API endpoint, its form
 * fields and its table columns — and the same config drives the list view,
 * the create/edit form, search and the programme-assets view. Adding a new
 * archive type means adding one entry here.
 */

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "year"
  | "month"
  | "money"
  | "select"
  | "checkbox"
  | "file"
  | "tags";

export interface EntityField {
  name: string;
  label: string;
  type: FieldType;
  accept?: string;
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
  help?: string;
  span?: 1 | 2;
  /** Pre-filled value when creating a new record. */
  defaultValue?: string;
}

export interface EntityColumn {
  name: string;
  label: string;
  render?: "text" | "badge" | "money" | "year" | "status" | "excerpt";
}

export type EntityKey =
  | "photos"
  | "timeline"
  | "stories"
  | "people"
  | "sponsors"
  | "sponsorshipPackages"
  | "documents"
  | "videos";

export interface EntityConfig {
  key: EntityKey;
  singular: string;
  plural: string;
  endpoint: string;
  icon: LucideIcon;
  description: string;
  titleField: string;
  subtitle: (row: Record<string, unknown>) => string;
  fields: EntityField[];
  columns: EntityColumn[];
  /** Rendered as a card grid instead of a table. */
  view: "grid" | "table";
  upload?: boolean;
  /** Allow selecting many files at once (Photos, Documents). */
  uploadMultiple?: boolean;
  emptyHint: string;
}

export const ROLE_OPTIONS = [
  "Player",
  "Manager",
  "Coach",
  "Committee Member",
  "Volunteer",
  "Referee",
  "Sponsor",
].map((r) => ({ value: r, label: r }));

export const DOCUMENT_TYPE_OPTIONS = [
  { value: "newspaper", label: "Newspaper article" },
  { value: "programme", label: "Programme scan" },
  { value: "team-sheet", label: "Team sheet" },
  { value: "sponsor-info", label: "Sponsor details (past and present)" },
  { value: "volunteer-info", label: "Volunteer information" },
  { value: "other", label: "Other document" },
];

export const SPONSOR_PACKAGES = [
  { value: "Eighth-page advert", label: "Eighth-page advert" },
  { value: "Quarter-page advert", label: "Quarter-page advert" },
  { value: "Half-page advert", label: "Half-page advert" },
  { value: "Full-page advert", label: "Full-page advert" },
  { value: "Inside cover advert", label: "Inside cover advert" },
  { value: "Outside back cover advert", label: "Outside back cover advert" },
];

/** Format a pence amount as a clean £ price (50000 → "£500", 2500 → "£25"). */
export function priceLabel(pence: number): string {
  const v = pence / 100;
  return `£${v % 1 === 0 ? v.toFixed(0) : v.toFixed(2)}`;
}

const DECADE_OPTIONS = [
  "1970s",
  "1980s",
  "1990s",
  "2000s",
  "2010s",
  "2020s",
].map((d) => ({ value: d, label: d }));

const yearField: EntityField = { name: "year", label: "Year", type: "year", placeholder: "e.g. 1983" };

/**
 * Visibility (safeguarding): every record is private by default and only
 * becomes eligible for publication when an admin sets it explicitly.
 */
export const VISIBILITY_OPTIONS = [
  { value: "admin_only", label: "Admin Only" },
  { value: "programme", label: "Programme Only" },
  { value: "future_public", label: "Future Public Archive" },
];

const visibilityField: EntityField = {
  name: "visibility",
  label: "Visibility",
  type: "select",
  options: VISIBILITY_OPTIONS,
  defaultValue: "admin_only",
  help: "Admin Only by default. Nothing is ever public automatically.",
};

const visibilityColumn: EntityColumn = { name: "visibility", label: "Visibility", render: "badge" };
const programmeFlag: EntityField = {
  name: "includeInProgramme",
  label: "Include in Programme",
  type: "checkbox",
  help: "Adds this item to Programme Assets so it can be placed in the anniversary programme.",
};

export const ENTITY_CONFIGS: Record<string, EntityConfig> = {
  photos: {
    key: "photos",
    singular: "Photograph",
    plural: "Photographs",
    endpoint: "/api/photos",
    icon: Camera,
    description: "Photographs from across the club's 50 years.",
    titleField: "title",
    subtitle: (r) => [r.year ?? "Undated", r.contributor].filter(Boolean).join(" · "),
    view: "grid",
    upload: true,
    uploadMultiple: true,
    emptyHint:
      "No photographs yet. Upload the first one — originals are kept in durable cloud storage.",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, placeholder: "e.g. First team line-up, 1978", span: 2 },
      yearField,
      { name: "decade", label: "Decade", type: "select", options: DECADE_OPTIONS, placeholder: "Auto from year" },
      { name: "description", label: "Description", type: "textarea", span: 2, placeholder: "What is happening in the photograph?" },
      { name: "tags", label: "Tags", type: "tags", span: 2, placeholder: "tournament, team-sheet, clubhouse", help: "Comma separated." },
      { name: "people", label: "People", type: "tags", placeholder: "Peggy Doyle, Alan Whitfield", help: "Comma separated names." },
      { name: "teams", label: "Teams", type: "tags", placeholder: "Rangers, Under-12s" },
      { name: "contributor", label: "Contributor", type: "text", placeholder: "Who donated this?" },
      { name: "file", label: "Image file", type: "file", accept: "image/*" },
      { name: "featured", label: "Featured", type: "checkbox", help: "Shows prominently in galleries." },
      programmeFlag,
    ],
    columns: [
      { name: "title", label: "Title" },
      { name: "year", label: "Year", render: "year" },
      { name: "tags", label: "Tags", render: "badge" },
      { name: "contributor", label: "Contributor" },
      { name: "includeInProgramme", label: "Programme", render: "status" },
    ],
  },

  timeline: {
    key: "timeline",
    singular: "Timeline Event",
    plural: "Timeline",
    endpoint: "/api/timeline",
    icon: ScrollText,
    description: "Chronology of the club, 1978 onwards.",
    titleField: "title",
    subtitle: (r) => (r.year ? String(r.year) : ""),
    view: "table",
    emptyHint: "No timeline events yet. Add the club's founding moment to begin the chronology.",
    fields: [
      yearField,
      {
        name: "month",
        label: "Month",
        type: "select",
        options: [
          { value: "", label: "Unknown" },
          ...["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map(
            (m, i) => ({ value: String(i + 1), label: m }),
          ),
        ],
      },
      { name: "title", label: "Title", type: "text", required: true, placeholder: "e.g. League founded", span: 2 },
      { name: "description", label: "Description", type: "textarea", span: 2, placeholder: "What happened?" },
      { name: "source", label: "Source", type: "text", placeholder: "Where does this come from?", help: "e.g. Club minute book, 1978." },
      { name: "featured", label: "Featured", type: "checkbox" },
      programmeFlag,
    ],
    columns: [
      { name: "year", label: "Year", render: "year" },
      { name: "title", label: "Event" },
      { name: "source", label: "Source" },
      { name: "featured", label: "Featured", render: "status" },
      { name: "includeInProgramme", label: "Programme", render: "status" },
    ],
  },

  stories: {
    key: "stories",
    singular: "Story",
    plural: "Stories",
    endpoint: "/api/stories",
    icon: HeartHandshake,
    description: "Historical memories submitted by players, parents and volunteers.",
    titleField: "title",
    subtitle: (r) => (r.submittedBy ? `Shared by ${r.submittedBy}` : ""),
    view: "table",
    emptyHint: "No stories yet. Every memory collected here can be printed in the programme.",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, placeholder: "e.g. My first match, 1979", span: 2 },
      yearField,
      { name: "submittedBy", label: "Submitted by", type: "text", placeholder: "Storyteller's name" },
      { name: "storyText", label: "Story", type: "textarea", span: 2, placeholder: "The memory in the contributor's own words…" },
      { name: "featured", label: "Featured", type: "checkbox" },
      programmeFlag,
    ],
    columns: [
      { name: "title", label: "Title" },
      { name: "year", label: "Year", render: "year" },
      { name: "submittedBy", label: "Submitted by" },
      { name: "storyText", label: "Extract", render: "excerpt" },
      { name: "includeInProgramme", label: "Programme", render: "status" },
    ],
  },

  people: {
    key: "people",
    singular: "Person",
    plural: "People",
    endpoint: "/api/people",
    icon: UserSquare2,
    description: "Players, managers, coaches, committee members, volunteers, referees and sponsors.",
    titleField: "firstName",
    subtitle: (r) => `${r.role}${r.yearsInvolved ? ` · ${r.yearsInvolved}` : ""}`,
    view: "table",
    emptyHint: "No people recorded yet. Add the first former player or volunteer.",
    fields: [
      { name: "firstName", label: "First name", type: "text", required: true },
      { name: "lastName", label: "Last name", type: "text" },
      { name: "yearsInvolved", label: "Years involved", type: "text", placeholder: "e.g. 1978 – 1986" },
      { name: "role", label: "Role", type: "select", options: ROLE_OPTIONS },
      { name: "notes", label: "Notes", type: "textarea", span: 2, placeholder: "Anything worth remembering…" },
      programmeFlag,
    ],
    columns: [
      { name: "name", label: "Name" },
      { name: "role", label: "Role", render: "badge" },
      { name: "yearsInvolved", label: "Years" },
      { name: "includeInProgramme", label: "Programme", render: "status" },
    ],
  },

  sponsors: {
    key: "sponsors",
    singular: "Sponsor",
    plural: "Sponsors",
    endpoint: "/api/sponsors",
    icon: Ticket,
    description: "Sponsorship packages, payments and adverts for the programme.",
    titleField: "businessName",
    subtitle: (r) => `${r.sponsorshipPackage} sponsor`,
    view: "table",
    emptyHint: "No sponsors yet. Sponsor pages in the programme are built from this list.",
    fields: [
      { name: "businessName", label: "Business name", type: "text", required: true, span: 2 },
      yearField,
      { name: "contactName", label: "Contact name", type: "text" },
      { name: "email", label: "Email", type: "text", placeholder: "contact@example.co.uk" },
      { name: "phone", label: "Phone", type: "text" },
      { name: "website", label: "Website", type: "text", placeholder: "https://…" },
      { name: "sponsorshipPackage", label: "Package", type: "select", options: SPONSOR_PACKAGES },
      { name: "amount", label: "Amount (£)", type: "money" },
      { name: "file", label: "Logo file", type: "file", accept: "image/*" },
      { name: "paid", label: "Paid", type: "checkbox" },
      { name: "advertReceived", label: "Advert received", type: "checkbox" },
      { name: "notes", label: "Notes", type: "textarea", span: 2 },
      { name: "currentKitSponsor", label: "Current kit sponsor", type: "checkbox" },
      programmeFlag,
    ],
    columns: [
      { name: "businessName", label: "Business" },
      { name: "year", label: "Year", render: "year" },
      { name: "sponsorshipPackage", label: "Package", render: "badge" },
      { name: "amount", label: "Amount", render: "money" },
      { name: "paid", label: "Payment", render: "status" },
      { name: "advertReceived", label: "Advert", render: "status" },
      { name: "currentKitSponsor", label: "Kit sponsor", render: "status" },
      { name: "includeInProgramme", label: "Programme", render: "status" },
    ],
  },

  sponsorshipPackages: {
    key: "sponsorshipPackages",
    singular: "Advert option",
    plural: "Advert options",
    endpoint: "/api/sponsorship-packages",
    icon: Gem,
    description:
      "Programme advert sizes and premium cover placements. Publish prices to display them on the public Sponsors page.",
    titleField: "name",
    subtitle: (r) => (Number(r.price) > 0 ? priceLabel(Number(r.price)) : "Price not set"),
    view: "table",
    emptyHint:
      "No advert options yet — add advert sizes and premium cover placements, then publish the offers.",
    fields: [
      { name: "name", label: "Advert placement", type: "text", required: true, span: 2, placeholder: "e.g. Half-page advert" },
      { name: "price", label: "Price (£)", type: "money" },
      { name: "sortOrder", label: "Sort order", type: "number", placeholder: "10, 20, 30…" },
      {
        name: "benefits",
        label: "Advert space details",
        type: "textarea",
        span: 2,
        placeholder: "One half-page advert in the printed programme…",
        help: "Describe the advert space included. All advertisers are mentioned in the programme and on the website.",
      },
    ],
    columns: [
      { name: "name", label: "Tier" },
      { name: "price", label: "Price", render: "money" },
      { name: "benefits", label: "Benefits", render: "excerpt" },
      { name: "sortOrder", label: "Order" },
    ],
  },

  documents: {
    key: "documents",
    singular: "Document",
    plural: "Documents",
    endpoint: "/api/documents",
    icon: FileText,
    description: "Newspaper articles, programme scans, team sheets and administrative records.",
    titleField: "title",
    subtitle: (r) => [r.year, DOCUMENT_TYPE_OPTIONS.find((d) => d.value === r.documentType)?.label ?? r.documentType]
      .filter(Boolean)
      .join(" · "),
    view: "table",
    upload: true,
    uploadMultiple: true,
    emptyHint: "No documents yet. Scan or photograph newspaper cuttings and programme pages.",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, span: 2, placeholder: "e.g. League celebrates ten years" },
      yearField,
      { name: "documentType", label: "Document type", type: "select", options: DOCUMENT_TYPE_OPTIONS },
      { name: "contributor", label: "Contributor", type: "text", placeholder: "Who provided this?" },
      { name: "file", label: "File", type: "file", accept: ".pdf,image/*,.doc,.docx,.txt,.csv" },
      { name: "description", label: "Description", type: "textarea", span: 2 },
      programmeFlag,
    ],
    columns: [
      { name: "title", label: "Title" },
      { name: "year", label: "Year", render: "year" },
      { name: "documentType", label: "Type", render: "badge" },
      { name: "contributor", label: "Contributor" },
      { name: "includeInProgramme", label: "Programme", render: "status" },
    ],
  },
};

ENTITY_CONFIGS.videos = {
  key: "videos",
  singular: "Video link",
  plural: "Videos",
  endpoint: "/api/videos",
  icon: Video,
  description: "External video links only (YouTube, Google Drive, OneDrive) — no video files are stored.",
  titleField: "title",
  subtitle: (r) => (r.year ? String(r.year) : "Undated"),
  view: "table",
  emptyHint: "No video links yet. Paste a YouTube, Google Drive or OneDrive link — files are never uploaded.",
  fields: [
    { name: "title", label: "Video title", type: "text", required: true, span: 2, placeholder: "e.g. Finals day, 1994" },
    yearField,
    { name: "url", label: "External video URL", type: "text", required: true, span: 2, placeholder: "https://www.youtube.com/watch?v=…", help: "YouTube, Google Drive or OneDrive link. Video files are never stored." },
    { name: "contributor", label: "Contributor", type: "text", placeholder: "Who shared this?" },
    { name: "description", label: "Description", type: "textarea", span: 2 },
  ],
  columns: [
    { name: "title", label: "Title" },
    { name: "year", label: "Year", render: "year" },
    { name: "url", label: "Link", render: "text" },
    { name: "visibility", label: "Visibility", render: "badge" },
  ],
};

// Every content collection carries the safeguarding visibility control.
for (const cfg of Object.values(ENTITY_CONFIGS)) {
  if (!cfg.fields.some((f) => f.name === "visibility")) cfg.fields.push(visibilityField);
  if (!cfg.columns.some((c) => c.name === "visibility")) cfg.columns.push(visibilityColumn);
}

export const ENTITY_KEYS = Object.keys(ENTITY_CONFIGS) as EntityKey[];

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
