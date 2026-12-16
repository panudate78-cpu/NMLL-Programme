import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Inbox,
  FolderCheck,
  History,
  HeartHandshake,
  Ticket,
  Users,
  PenTool,
  Plus,
  ScrollText,
  FileText,
  Sparkles,
  Eye,
  Mail,
} from "lucide-react";
import { getDb } from "@/db";
import { activity } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClearArchiveButton } from "@/components/admin/ClearArchiveButton";
import { getStats } from "@/lib/queries";
import { ensureSeeded } from "@/lib/seed";
import { formatMoney, relativeTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

const ENTITY_LABELS: Record<string, string> = {
  photo: "Photograph",
  timeline: "Timeline event",
  story: "Story",
  person: "Person",
  sponsor: "Sponsor",
  document: "Document",
  programme: "Programme",
  "programme-page": "Programme page",
};

export default async function DashboardPage() {
  const db = await getDb();
  await ensureSeeded();
  const stats = await getStats();
  const recent = await db.select().from(activity).orderBy(activity.createdAt).limit(10);

  const widgets = [
    { label: "Total photos", value: stats.photos, icon: Camera, href: "/admin/archive/photos", tone: "bg-sky-50 text-sky-700" },
    { label: "Timeline entries", value: stats.timelineEvents, icon: ScrollText, href: "/admin/archive/timeline", tone: "bg-emerald-50 text-emerald-700" },
    { label: "Stories collected", value: stats.stories, icon: HeartHandshake, href: "/admin/archive/stories", tone: "bg-amber-50 text-amber-700" },
    { label: "Sponsors acquired", value: stats.sponsors, icon: Ticket, href: "/admin/archive/sponsors", tone: "bg-violet-50 text-violet-700" },
    { label: "Programme pages", value: stats.programmePages, icon: PenTool, href: "/admin/programme", tone: "bg-primary/10 text-primary" },
    { label: "Programme assets", value: stats.programmeAssets, icon: FolderCheck, href: "/admin/programme-assets", tone: "bg-gold/15 text-gold-foreground" },
    { label: "Pending submissions", value: stats.pendingSubmissions, icon: Inbox, href: "/admin/submissions", tone: "bg-rose-50 text-rose-700" },
    { label: "RSVP registrations", value: stats.rsvpRegistrations, icon: Mail, href: "/admin/rsvps", tone: "bg-teal-50 text-teal-700" },
    { label: "Estimated attendance", value: stats.rsvpEstimatedAttendance, icon: Users, href: "/admin/rsvps", tone: "bg-cyan-50 text-cyan-700" },
    { label: `Page views · ${stats.pageViewsToday} today`, value: stats.pageViewsTotal, icon: Eye, href: "/", tone: "bg-indigo-50 text-indigo-700" },
  ];

  const quickActions = [
    { label: "Upload photo", href: "/admin/archive/photos?new=1", icon: Camera },
    { label: "Add timeline event", href: "/admin/archive/timeline", icon: ScrollText },
    { label: "Add story", href: "/admin/archive/stories?new=1", icon: HeartHandshake },
    { label: "Add sponsor", href: "/admin/archive/sponsors?new=1", icon: Ticket },
    { label: "Add person", href: "/admin/archive/people?new=1", icon: Users },
    { label: "Upload document", href: "/admin/archive/documents?new=1", icon: FileText },
    { label: "Review submissions", href: "/admin/submissions", icon: Inbox },
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Archive Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            New Malden Little League · 50 years of football · every record entered once, used everywhere.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/programme-assets">
              <FolderCheck className="size-4" /> Programme Assets
            </Link>
          </Button>
          <Button variant="gold" size="sm" asChild>
            <Link href="/admin/programme">
              <PenTool className="size-4" /> Open Programme Builder
            </Link>
          </Button>
        </div>
      </div>

      {/* Widgets */}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {widgets.map((w) => (
          <Link key={w.label} href={w.href}>
            <Card className="group h-full transition-all hover:-translate-y-0.5 hover:shadow-md">
              <CardContent className="p-4">
                <div className={`flex size-9 items-center justify-center rounded-lg ${w.tone}`}>
                  <w.icon className="size-4.5" />
                </div>
                <div className="mt-3 font-display text-3xl font-semibold tabular-nums">{w.value}</div>
                <div className="mt-0.5 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{w.label}</span>
                  <ArrowRight className="size-3.5 text-muted-foreground/0 transition-all group-hover:text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Collection progress */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Collection progress</CardTitle>
              <p className="text-sm text-muted-foreground">
                Two years of collecting — {stats.programmeAssets} items already flagged for the programme.
              </p>
            </div>
            <Badge variant="gold">
              <Sparkles className="size-3" /> 50th Anniversary
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Sponsorship secured</span>
                  <span className="font-medium tabular-nums">{formatMoney(stats.sponsorTotalPence)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{
                      width: `${stats.sponsors ? Math.round((stats.sponsorsPaid / stats.sponsors) * 100) : 0}%`,
                    }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {stats.sponsorsPaid} of {stats.sponsors} sponsors have paid
                </p>
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Archive breadth</span>
                  <span className="font-medium tabular-nums">
                    {stats.photos + stats.documents + stats.timelineEvents + stats.stories + stats.people} records
                  </span>
                </div>
                <div className="flex gap-1">
                  {[
                    { n: stats.photos, c: "bg-sky-500" },
                    { n: stats.timelineEvents, c: "bg-emerald-500" },
                    { n: stats.stories, c: "bg-amber-500" },
                    { n: stats.people, c: "bg-violet-500" },
                    { n: stats.documents, c: "bg-navy" },
                  ].map((seg, i) => (
                    <div
                      key={i}
                      className={`h-2 rounded-full ${seg.c}`}
                      style={{
                        width: `${Math.max((seg.n / Math.max(stats.photos + stats.timelineEvents + stats.stories + stats.people + stats.documents, 1)) * 100, 3)}%`,
                      }}
                    />
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Photos · timeline · stories · people · documents
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-border pt-4">
              <div className="mb-2.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Quick add
              </div>
              <div className="flex flex-wrap gap-2">
                {quickActions.map((a) => (
                  <Button key={a.label} variant="outline" size="sm" asChild>
                    <Link href={a.href}>
                      <a.icon className="size-3.5" /> {a.label}
                    </Link>
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <p className="text-sm text-muted-foreground">Everything that changes is logged.</p>
          </CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <p className="text-sm text-muted-foreground">No activity yet.</p>
            ) : (
              <ul className="space-y-3">
                {recent.map((a) => (
                  <li key={a.id} className="flex items-start gap-2.5">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary/60" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">
                        <span className="font-medium capitalize">{a.action}</span>{" "}
                        <span className="text-muted-foreground">
                          {ENTITY_LABELS[a.entity] ?? a.entity}
                        </span>
                        {a.label && <span className="text-muted-foreground"> — {a.label}</span>}
                      </p>
                      <p className="text-xs text-muted-foreground/80">{relativeTime(a.createdAt)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Getting started */}
      <Card className="mt-6 border-gold/30 bg-gradient-to-r from-gold/5 to-transparent">
        <CardContent className="flex flex-wrap items-center gap-4 p-5">
          <div className="flex size-10 items-center justify-center rounded-lg bg-gold/15 text-gold-foreground">
            <History className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base font-semibold">How this system works</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Enter each photograph, story, person or sponsor <strong>once</strong>. Tick{" "}
              <em>Include in Programme</em> to collect it in Programme Assets. The Programme Builder then
              generates pages — decades, timeline, sponsors, volunteers — straight from the archive.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/library">
              Browse the library <Plus className="size-3.5" />
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Danger zone — one-click reset while the archive is still test data */}
      <Card className="mt-6 border-destructive/30">
        <CardContent className="flex flex-wrap items-center gap-4 p-5">
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base font-semibold">Starting fresh?</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              One click removes every archive record, programme and submission — for clearing test
              data before the real collection begins. Stored files go too; the activity log is kept.
            </p>
          </div>
          <ClearArchiveButton />
        </CardContent>
      </Card>
    </div>
  );
}
