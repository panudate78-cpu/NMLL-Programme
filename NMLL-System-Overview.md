# New Malden Little League — Website, Admin & Programme Maker

**What the system does — a feature list for NMLL admins**
Live at `nmllarchive.co.uk` · Built for the 50th Anniversary, 2028 · Last updated: December 2026

---

## At a glance

| Area | What it does, in one line |
|---|---|
| **Public website** | Collects contributions, showcases the archive story, attracts sponsors — safely. |
| **Admin system** | One password-protected place to review, approve and manage every record. |
| **Programme Maker** | Builds the 50th Anniversary Programme straight from the archive — then exports to PDF. |

**Golden rule of the whole system:** *every record is entered once and used everywhere — nothing becomes public without an explicit approval.*

---

## 1. The public website (`nmllarchive.co.uk`)

### Look & identity
- The **NMLL crest** as the site logo, browser-tab favicon and phone home-screen icon.
- **Faint page-specific photo backdrops** — each page carries a different ghost image from real league material (finals-day crowd, the crest, the trophy…). Never stock or AI imagery.
- Pages: **Home, About, Contribute, Contact, Timeline Highlights, Sponsors**.

### Home page
- Anniversary celebration section (Manor Park, summer 2028) and what the day includes.
- "What we're looking for" and "We'd particularly like to hear from" (players, managers, referees, volunteers, parents, sponsors…).
- **Finals day gallery — 13 photos** in a gap-free responsive grid with two wide feature tiles.
- "The project so far": Collect → Archive → Programme.
- Sponsor call-out ("Support the league") linking to the sponsor form.
- Contact: `website.nmll@gmail.com` (the only address the site ever shows).

### Contribution page — the heart of the project
- **9 contribution types:** Photograph, Programme scan, Team sheet, Story, Memory, Newspaper article, Historical document, **Sponsor details (past and present)**, Video (external link only).
- **Year field** ("if you know it") — feeds the timeline, the decade generator and the safeguarding rule.
- **File sending:** multi-select, up to **50 MB per file**, sent straight to durable cloud storage — with an automatic fallback so uploads can never hang or be lost (30-second cap, then the file travels with the form itself).
- **Permission checkbox** — explicit consent wording covering the Programme, archive website and social media.
- **Everything is private until reviewed.** The form says so; the system enforces it.
- Contributions arrive in the admin queue in seconds.

### Two sponsor paths (by design)
| | Past & present sponsors | New sponsors |
|---|---|---|
| **Where** | Contribute page → "Sponsor details (past and present)" | `/sponsors` enquiry form |
| **What happens** | Approved → becomes an archive sponsor record (with year) → appears in **"With thanks to our sponsors"** on the Timeline page once you publish it (name + year only) | Lands in the admin queue as a **lead** (with phone number) for you to follow up |
| **Money** | None involved | **None stored** — payment is arranged directly with the league, offline. The site never touches account details. |

### Timeline Highlights
- Published timeline events, newest first.
- The public sponsors list described above — business names and years only; contact details never leave the admin system.

### Safeguarding on the public pages (honest wording)
- "How contributions work" (About), the Contact footer and the form footnote all state the real rule:
  **names may stay in material dated July 2009 or earlier** (everyone in it is 18+ by July 2027 — e.g. the original 1978 programme); **anything newer never shows children's names**, current player details or contact information.
- Only material **explicitly approved** ever appears publicly — and only after the 2028 anniversary for the future public archive.

---

## 2. The admin system (`/admin` — password protected)

### Dashboard
- **Live counters:** total photos · timeline entries · stories · sponsors · programme pages · programme assets · pending submissions — each one click from its section.
- **Quick actions:** upload photo, add timeline event, add story, add sponsor, add person, upload document, review submissions.
- **Collection progress** panel and a **recent activity feed** (who did what, when).

### Submissions queue (moderation)
- Every public contribution lands here first — **nothing becomes an archive record or anything public without your approval.**
- Each row shows: type (including **"Sponsorship enquiry"** badges), **year**, permission granted ✓/✗, contributor email, **phone** (for enquiries), and **attachments that open in the browser**.
- **Approve** creates the correct archive record automatically:
  - Photographs → photo record(s) — multi-file batches supported
  - Scans/documents/newspapers → document record
  - Stories & memories → story record
  - Sponsor details → sponsor record (year included)
  - Video → video-link record (video files are never accepted — links only)
- **Approving anything with a year also creates a draft timeline event** (Admin Only) — so the contribution-to-programme chain runs end to end.
- **Contact messages and sponsorship enquiries stay correspondence only** — they never become archive content.
- Reject, or send back to pending, at any point.
- A **"Safeguarding cut-off" note** sits at the top of the queue (July 2009 rule) next to each row's year badge.

### The archive — seven collections, one source of truth
**Photographs · Documents · Stories · People · Sponsors · Timeline events · Videos**

- Table/grid views with search, full edit dialogs (title, year, description, contributor, tags, packages, amounts…), and delete.
- **Three visibility levels on every record:** `Admin Only` → `Programme Only` → `Future Public Archive`. Nothing is ever public automatically.
- **"Include in Programme" flag** on every record type — your staging decision for the book.
- **Global search** in the admin header across *all* collections, deep-linking straight to the exact record.
- **Programme Assets page:** one shelf showing everything flagged "Include in Programme", across all collections.

---

## 3. The Programme Maker — create the 2028 book

**Admin-only. Generated from the archive, edited in place — smart content blocks over fixed A4 layouts. No Canva clone, no freeform canvas.**

### Structure
- Create programmes (title, subtitle, year); organise them into **pages with fixed A4 layouts**:
  **cover, contents, welcome, timeline, decade, historical feature, team, sponsor, volunteer, gallery, memories, contributors, feature, back cover** (14 page types).
- **Drag and drop** to reorder pages and content blocks — you arrange; the layouts take care of themselves.

### Smart content blocks (14)
`text` · `quote` · `photo` · `photo-grid` · `timeline` · `decade-intro` · `story` · `people-list` · `sponsor-grid` · `sponsor-list` · `stats` · `crest` · `divider` · `contents`

Blocks **reference archive records by ID** — regenerate or update the archive and the programme content follows. No copy-paste, no double entry.

### One-click auto-generation (9 kinds)
| Generator | What it builds |
|---|---|
| **Full programme** | A complete first draft of the whole book |
| **Decade** (e.g. 1990s) | Decade intro + timeline events + photos + stories from that decade |
| **Gallery** | Photo-grid pages from a decade's photographs |
| **Sponsors** | "Our Sponsors" pages (6 sponsors per page, package order) |
| **Timeline** | Timeline block pages from published events |
| **Memories** | Story/memory pages |
| **Contributors** / **Volunteers** | People-list pages by role |
| **Cover** | Cover page |

Generators are **idempotent** — run one twice and you're told "already exists" instead of getting duplicates.

### Output
- **On-screen preview and PDF export use the same pipeline — what you see is exactly what prints.**
- One click downloads the whole programme as a **PDF** (`title-year.pdf`), ready for print or sharing.
- Every export is written to the activity log.

---

## 4. Reliability, safety & cost

- **Safeguarding by construction:** everything starts `Admin Only`; publication is always an explicit choice; the July 2009 name rule is stated publicly and repeated in the moderation queue.
- **No money on the site:** no payments, no account details, no card forms — ever.
- **Files are durable:** uploads go to cloud storage first (50 MB per file), with an automatic server-side fallback; files are never wiped by site updates.
- **Database:** Neon PostgreSQL with **continuous backups (point-in-time recovery)** and automatic schema migrations.
- **Admin security:** HTTP password gate on all admin pages and APIs; the public contribution intake is the only exempt route.
- **Activity log:** creates, updates, approvals and exports are all recorded with who/what/when.
- **Free-plan friendly:** preview builds are disabled — every merged change costs exactly **one production build (~20 seconds)**. No surprise Vercel bills.
- **Local development** runs with its own isolated database; production data never leaves production.

---

### Numbers worth knowing

| | |
|---|---|
| Contribution types | **9** (+ contact & sponsor enquiry forms) |
| Archive collections | **7** |
| Programme block types | **14** |
| A4 page layouts | **14** |
| Auto-generators | **9** |
| Gallery photos on the home page | **13** |
| Max file size | **50 MB each** |
| Name cut-off | **July 2009** (18 years before July 2027) |
| Deploys | **1 per merged change, ~20 s** |

*Everything above is live and tested. Questions → `website.nmll@gmail.com`.*
