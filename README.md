# NMLL 50th Anniversary Archive

**The central historical archive, content management and programme generation system for New Malden Little League's first 50 years.**

Over the next two years the club is collecting photographs, videos, newspaper articles, programme scans, team sheets, sponsor information, volunteer information, former player information and historical memories. This system is the single source of truth for all of it — and the printed 50th Anniversary programme is **generated from the archive**, never built from scratch.

## Core concept

Every archive item is entered **once**. From that single record the system can generate:

- programme pages
- timeline pages
- sponsor pages
- volunteer pages
- website content
- anniversary content

Tick **Include in Programme** on any record and it lands in *Programme Assets* — the collection the builder turns into pages. Assets can be accumulated slowly over the two-year collection period.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS 4 + shadcn-style UI components |
| Database | SQLite (local file `data/nmll.db`) via Drizzle ORM |
| File storage | Local disk (`uploads/`) served through `/api/files/*` |
| PDF engine | `@react-pdf/renderer` — server-side, print-ready A4, no browser needed |
| Drag & drop | `@dnd-kit` for pages and content blocks |

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
```

The first visit seeds a demo archive (founding history 1978–2026, 16 photographs, 19 timeline events, 8 memories, 15 people, 10 sponsors, 6 documents) **and** a fully generated example programme, so every screen is usable immediately. Real data always wins: seeding only runs while the archive is completely empty.

Other scripts:

```bash
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm run build      # production build
```

## Where things live

```
src/
├── app/
│   ├── page.tsx                     # Archive dashboard (widgets, activity, quick add)
│   ├── archive/
│   │   ├── photos/                  # Photo grid: upload, edit, tag, star for programme
│   │   ├── timeline/                # Dedicated visual timeline — click any entry to edit
│   │   ├── stories/                 # Historical memories
│   │   ├── people/                  # Players, managers, coaches, committee, volunteers, referees
│   │   ├── sponsors/                # Packages, payments, adverts, logos
│   │   └── documents/               # Newspaper cuttings, programme scans, team sheets
│   ├── programme-assets/            # Everything ticked "Include in Programme"
│   ├── programme/                   # Programme list + builder ([id])
│   ├── library/                     # Global search across all collections
│   └── api/                         # REST endpoints (CRUD, search, stats, generation, PDF export)
├── components/
│   ├── ui/                          # Button, Card, Dialog, Table, Select… (shadcn-style)
│   ├── archive/                     # EntityView, FormDialog, TimelineView (schema-driven)
│   └── programme/builder/           # Builder: page list, canvas, properties, pickers, generation
├── db/
│   ├── schema.ts                    # Drizzle schema — the archive data model
│   └── index.ts                     # SQLite connection + auto-migration
└── lib/
    ├── entities.ts                  # Schema-driven config per collection (forms, tables, search)
    ├── queries.ts                   # Dashboard stats + global search
    ├── seed.ts                      # Demo archive + example programme (only when empty)
    └── programme/
        ├── sections.ts              # Content-block model + page types
        ├── store.ts                 # Programme/page/section persistence
        ├── generate.ts              # AUTO PAGE GENERATION from archive records
        ├── resolve.ts               # Turns block references into real archive content
        └── pdf.tsx                  # PDF export engine (A4, print-ready)
```

## Database structure

- **timeline_events** — year, month, title, description, decade, source, featured, include_in_programme
- **photos** — title, year, decade, description, tags, people, teams, contributor, filepath, featured, include_in_programme
- **documents** — title, year, document_type, contributor, description, filepath, include_in_programme
- **stories** — title, year, submitted_by, story_text, featured, include_in_programme
- **people** — first_name, last_name, years_involved, role, notes, include_in_programme
- **sponsors** — business_name, contact, email, phone, package, amount (pence), paid, advert_received, logo, website, include_in_programme
- **programmes / programme_pages / programme_sections** — the builder; sections store `{ kind, data }` JSON that *references* archive ids
- **media, activity** — uploads index and audit log

Migrations live in `drizzle/` and apply automatically on boot.

## Programme Builder

- **Page types:** Cover, Welcome, Timeline, Decade, Historical Feature, Team Page, Sponsor Page, Volunteer Page, Gallery, Memories, Contributors, Contents, Feature, Back Cover.
- **Smart content blocks** (not a blank canvas): text, pull quote, photograph, photo gallery, timeline, decade opener, memories, people list, sponsor adverts, sponsor thank-yous, statistics strip, crest, divider, contents.
- **Drag & drop:** reorder pages in the sidebar and content blocks on the page canvas.
- **Auto page generation** (toolbar → *Generate*): whole programme, cover, timeline, sponsor section, memories, contributors, volunteers, gallery, or any single decade (decade opener + chronology + memories + photo gallery, pulling events/photos/stories dated in that decade).
- Blocks reference archive ids — editing the archive later updates the programme automatically.
- **Export PDF** renders the same resolved content to a print-ready A4 PDF server-side.

## Search

Global search (top bar and `/library`) covers photographs, people, documents, stories, sponsors and timeline events in one query, with keyboard navigation and deep links straight into the edit dialog.

## Backup

Everything that matters is two paths:

```
data/nmll.db      # the entire archive database
uploads/          # every uploaded file
```

Copy both to preserve the archive.
