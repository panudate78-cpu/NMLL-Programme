# NMLL 50th Anniversary Archive

The central historical archive, content management and programme generation system for
New Malden Little League's first 50 years — preserving NMLL history since 1978 and building
the official **50th Anniversary Programme (2028)**.

**Live domain:** [nmllarchive.co.uk](https://nmllarchive.co.uk) — deployed on **Vercel** with a
**Neon** Postgres database.

## Core concept

Enter each photograph, story, person, sponsor or document **once**. Tick *Include in Programme*
and the record becomes a **Programme Asset**. The Programme Builder then generates pages —
decades, galleries, timelines, sponsors, volunteers, contributors — straight from the archive.
The archive, not a design tool, is the source of truth for the programme.

The site has two halves:

| Public website (`/`) | Admin system (`/admin`) |
| --- | --- |
| Home, About, Contribute, Contact, Timeline Highlights | Dashboard, archive collections, submissions queue, Programme Assets, Programme Builder |
| Contribution portal — the main public feature | Primary workspace; Programme Builder is admin-only |
| Only ever shows content explicitly marked *Future Public Archive* | Everything private by default |

There are intentionally **no public archive browsing pages** yet. The archive becomes the
league's permanent digital history after the 2028 anniversary.

## Tech stack

- **Next.js 16** (App Router, Turbopack), **TypeScript**, **Tailwind v4**
- **Drizzle ORM** on **Postgres everywhere**:
  - Production (Vercel): **Neon** via `DATABASE_URL`
  - Local development: embedded Postgres via **PGlite** (pure WASM — no install, no native build)
    persisted to `data/nmll.pglite`
- **shadcn/ui**-style components (Radix primitives, lucide icons)
- Local file storage in `uploads/`, served through `/api/files/...`
- **PDF export** with `@react-pdf/renderer` (A4, built from archive content)

## Running it

```bash
npm install
npm run dev     # http://localhost:3000  (PGlite local database, auto-migrated)
npm run build
npm run start
npm run lint
npm run typecheck
```

On first run the local database is created and migrated from `drizzle/` — it starts **empty**.
There is no demo or sample content: the archive only ever holds real, factual material entered
by the club (no placeholder images, no generated stories). If a database previously ran an
older demo seed, clear it once with `scripts/purge-demo-content.sql`.

**Production environment variables:**

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string (switches the app from PGlite to Neon) |
| `ADMIN_PASSWORD` | Optional. When set, HTTP Basic auth (username `admin`) protects `/admin` and all APIs except the public `POST /api/submissions` intake |

Migrations in `drizzle/` run automatically on boot in both environments. Generate new ones with
`npx drizzle-kit generate`.

## Contribution system (most important public feature)

`/contribute` accepts: photographs, programme scans, team sheets, stories, memories, newspaper
articles, historical documents, sponsor information and video links. Fields: contributor name,
email, year, title, description and an optional file.

- Every submission lands in the **moderation queue** at `/admin/submissions` with status
  *pending* — **nothing becomes an archive record or appears publicly automatically**.
- **Approve** creates the matching archive record (always as *Admin Only*); **Reject** keeps it
  out with review notes. Contact messages arrive through the same queue.
- **Videos are links only** — YouTube / Google Drive / OneDrive URLs stored in the `videos`
  table. Video files are rejected by the intake and never hosted locally.

## Visibility & safeguarding

Every content record (photos, timeline, stories, people, sponsors, documents, videos) carries a
`visibility` column:

- `admin_only` — **default**, private to the admin system
- `programme` — designated for the 50th Anniversary Programme
- `future_public` — approved for the public archive **after** the anniversary

The public site only ever reads `future_public` rows (currently the Timeline Highlights page).
For this youth football organisation, names may be included in approved website and programme
material; children's names are avoided in social-media posts. Current player details and personal
contact information are not published. All publication requires explicit, moderated approval.
Set `ADMIN_PASSWORD` in production so the admin area and its APIs are access-controlled.

## Where things live

```
src/
  app/
    (public)/            # public site: /, /about, /contribute, /contact, /timeline-highlights
    admin/               # admin system: dashboard, archive/*, submissions, programme*, library
      layout.tsx         # wraps the admin area in the AppShell
    api/                 # REST endpoints (see below)
  components/
    ui/                  # shadcn-style primitives
    public/              # public header + contribution/contact forms
    admin/               # submissions moderation queue
    archive/             # EntityView, FormDialog, TimelineView, ProgrammeAssets…
    programme/builder/   # Programme Builder (pages, sections, properties, generation)
  db/
    schema.ts            # single source of truth — all tables (Drizzle, pg-core)
    index.ts             # PGlite (local) / Neon (production) connection + migrations
  lib/
    entities.ts          # schema-driven entity configs (forms, tables, search)
    queries.ts           # getStats, global search
    seed.ts              # no-op (archive starts empty; no demo content)
    uploads.ts           # local file storage helpers
    programme/           # sections, store, generators, resolver, PDF renderer
  proxy.ts               # opt-in ADMIN_PASSWORD gate for /admin and APIs (Next 16 proxy)
drizzle/                 # generated SQL migrations (Postgres)
uploads/                 # local file storage (photos/, documents/, submissions/)
data/                    # local PGlite database (gitignored)
```

### API surface

- Archive CRUD: `GET/POST /api/{timeline,photos,documents,stories,people,sponsors,videos}`,
  `PATCH/DELETE /api/<entity>/[id]`
- Intake & moderation: `POST /api/submissions` (public), `GET /api/submissions`,
  `PATCH/DELETE /api/submissions/[id]`, `POST /api/submissions/[id]/approve`
- Search & stats: `GET /api/search?q=`, `GET /api/stats`, `GET /api/activity`
- Files: `GET /api/files/<path>`
- Programme: `GET/POST /api/programmes`, `GET/PATCH/DELETE /api/programmes/[id]`,
  `POST .../{generate,pages,reorder}`, `GET .../export[?inline=1]`
- Builder: `PATCH/DELETE /api/pages/[pageId]`, `POST /api/pages/[pageId]/sections`,
  `POST .../sections/reorder`, `PATCH/DELETE /api/sections/[sectionId]`

Legacy URLs (`/archive/...`, `/programme`, `/library`) redirect to their `/admin/...`
equivalents.

## Attachments & file storage

Files (contributions, photographs, documents, sponsor logos) are stored **client-direct in
Vercel Blob** — durable, instance-independent storage that survives Vercel's `/tmp` recycling:

- The browser uploads straight to Blob via `upload()` from `@vercel/blob/client`, authorised
  by a short-lived token minted by `POST /api/upload` (`handleUpload`). Only the resulting
  URLs are sent to our API routes — request bodies stay tiny (serverless request bodies are
  capped at 4.5 MB, so a batch of photos can never travel through a function).
- **To enable:** Vercel Dashboard → Storage → create a *Blob* store → connect it to this
  project (Vercel injects `BLOB_READ_WRITE_TOKEN` automatically) → **redeploy**. The public
  Contribute page reads the flag at build time.
- **Until then** every upload falls back to local disk (`saveUpload`). On Vercel that is
  `/tmp`, which is wiped whenever the instance recycles — fine for trying things out, not
  for anything you want to keep.
- **Batches:** with Blob connected, the Contribute form and the admin Photos/Documents
  dialogs accept many files at once (up to 200 per submission, 50 MB each). Approving a
  photo/document submission creates **one archive record per attached file**.
- Moderation is unchanged: every submission lands in the queue first, nothing becomes an
  archive record or public automatically.

## Programme Builder

Admin-only. The Programme Builder has a **Make the Programme / Generate** feature that pulls content from the archive, then gives you a visual editor to refine the result. It includes **drag-and-drop reordering for both pages and content blocks within a page** (it is not a free-form page-layout canvas).

- **Generate everything** drafts the cover, welcome, the programme-flagged timeline, all available decade sections, sponsors, memories, contributors and the back cover. You can also generate just a timeline, one decade, sponsor pages, memories, contributors, volunteers, a gallery or a cover.
- Timeline sections pull the full set of events marked **Include in Programme**, rather than private/unselected archive events. Decade generation can add an opener, that decade's timeline, memories and gallery.
- Pages contain reusable **smart content blocks**: text, quotes, photos/photo grids, timelines, decade intros, stories, people lists, sponsor grids/lists, stats, crest, divider and contents. A properties panel lets you change content and layout, add or remove blocks, and insert pages.
- Generated blocks keep references to archive records, so changes to selected source material can flow through to the programme. Generation is designed to avoid duplicate pages if run again.
- The builder supports fixed A4 page types (cover, contents, welcome, timeline, decade, historical feature, team, sponsor, volunteer, gallery, memories, contributors, feature, back cover).
- Reorder pages and blocks with drag-and-drop, preview the programme, then export the whole book as a print-ready PDF. The same page resolver feeds preview and PDF export, so what you see is what exports.

## Search

Global search (admin header) queries all collections via case-insensitive Postgres `ILIKE` and
deep-links into the exact record (`/admin/archive/<kind>?edit=<id>`).

## Backup

- Production: Neon ships continuous backup / PITR — use the Neon console.
- Local: copy `data/nmll.pglite/` (database) and `uploads/` (files). The SQLite-era
  `data/nmll.db` files, if present, are obsolete and unused.
