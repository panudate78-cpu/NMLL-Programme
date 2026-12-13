import Link from "next/link";
import { sql } from "drizzle-orm";
import { Camera, FileText, HeartHandshake, ScrollText, Ticket, UserSquare2 } from "lucide-react";
import { db } from "@/db";
import { documents, people, photos, sponsors, stories, timelineEvents } from "@/db/schema";
import { LibrarySearch } from "@/components/LibrarySearch";
import { Card, CardContent } from "@/components/ui/card";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata = { title: "Search & Library — NMLL Archive" };

export default function LibraryPage() {
  ensureSeeded();

  const count = (name: string) => db.get<{ n: number }>(sql.raw(`select count(*) as n from ${name}`))?.n ?? 0;

  const counts = [
    { label: "Photographs", n: count("photos"), href: "/archive/photos", icon: Camera },
    { label: "Timeline", n: count("timeline_events"), href: "/archive/timeline", icon: ScrollText },
    { label: "Stories", n: count("stories"), href: "/archive/stories", icon: HeartHandshake },
    { label: "People", n: count("people"), href: "/archive/people", icon: UserSquare2 },
    { label: "Sponsors", n: count("sponsors"), href: "/archive/sponsors", icon: Ticket },
    { label: "Documents", n: count("documents"), href: "/archive/documents", icon: FileText },
  ];

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="font-display text-3xl font-semibold tracking-tight">Search the archive</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        One search across every photograph, person, document, story, sponsor and timeline event.
      </p>

      <div className="mt-6">
        <LibrarySearch />
      </div>

      <div className="mt-10">
        <h2 className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Browse by collection
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {counts.map((c) => (
            <Link key={c.label} href={c.href}>
              <Card className="transition-all hover:-translate-y-0.5 hover:shadow-md">
                <CardContent className="flex items-center gap-3 p-4">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <c.icon className="size-4.5" />
                  </span>
                  <span>
                    <span className="block font-display text-xl font-semibold tabular-nums">{c.n}</span>
                    <span className="block text-xs text-muted-foreground">{c.label}</span>
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
