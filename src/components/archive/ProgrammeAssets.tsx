"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, FileText, HeartHandshake, PenTool, ScrollText, Star, Ticket, UserSquare2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, formatMoney, truncate } from "@/lib/utils";

export interface AssetItem {
  id: number;
  kind: "photos" | "timeline" | "stories" | "people" | "sponsors" | "documents";
  title: string;
  meta: string;
  detail?: string;
  money?: number;
}

interface Props {
  items: AssetItem[];
}

const KIND_META: Record<AssetItem["kind"], { label: string; icon: React.ElementType; href: string; endpoint: string }> = {
  photos: { label: "Photographs", icon: Camera, href: "/admin/archive/photos", endpoint: "/api/photos" },
  timeline: { label: "Timeline events", icon: ScrollText, href: "/admin/archive/timeline", endpoint: "/api/timeline" },
  stories: { label: "Memories", icon: HeartHandshake, href: "/admin/archive/stories", endpoint: "/api/stories" },
  people: { label: "People", icon: UserSquare2, href: "/admin/archive/people", endpoint: "/api/people" },
  sponsors: { label: "Sponsors", icon: Ticket, href: "/admin/archive/sponsors", endpoint: "/api/sponsors" },
  documents: { label: "Documents", icon: FileText, href: "/admin/archive/documents", endpoint: "/api/documents" },
};

export function ProgrammeAssets({ items }: Props) {
  const router = useRouter();

  const grouped = Object.keys(KIND_META).map((kind) => ({
    kind: kind as AssetItem["kind"],
    meta: KIND_META[kind as AssetItem["kind"]],
    list: items.filter((i) => i.kind === kind),
  }));

  async function remove(item: AssetItem) {
    const meta = KIND_META[item.kind];
    const endpoint =
      item.kind === "timeline"
        ? `/api/timeline/${item.id}`
        : item.kind === "people"
          ? `/api/people/${item.id}`
          : `${meta.endpoint}/${item.id}`;
    const res = await fetch(endpoint, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ includeInProgramme: false }),
    });
    if (res.ok) {
      toast.success(`“${truncate(item.title, 40)}” removed from Programme Assets`);
      router.refresh();
    } else toast.error("Could not update item");
  }

  const total = items.length;

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-3xl font-semibold tracking-tight">Programme Assets</h1>
            <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-sm font-semibold text-gold-foreground tabular-nums">
              {total}
            </span>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Everything you have ticked <em>Include in Programme</em> across the archive. Build this up over the two
            years of collecting — the Programme Builder turns it into pages.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/archive/photos">Add more content</Link>
          </Button>
          <Button variant="gold" size="sm" asChild>
            <Link href="/admin/programme">
              <PenTool className="size-4" /> Build the programme
            </Link>
          </Button>
        </div>
      </div>

      {total === 0 ? (
        <Card className="mt-8 border-dashed">
          <CardContent className="p-12 text-center">
            <Star className="mx-auto size-10 text-gold/50" />
            <h2 className="mt-4 font-display text-lg font-semibold">No programme assets yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Open any archive record and switch on <strong>Include in Programme</strong>. It will appear here, ready
              for the builder.
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/admin/archive/photos">Photographs</Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/admin/archive/timeline">Timeline</Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/admin/archive/sponsors">Sponsors</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {grouped
            .filter((g) => g.list.length > 0)
            .map((group) => (
              <Card key={group.kind}>
                <CardHeader className="flex-row items-center justify-between space-y-0">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                      <group.meta.icon className="size-4" />
                    </span>
                    <CardTitle>{group.meta.label}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{group.list.length}</Badge>
                    <Button variant="ghost" size="xs" asChild>
                      <Link href={group.meta.href}>View all</Link>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="divide-y divide-border">
                    {group.list.slice(0, 8).map((item) => (
                      <li key={`${item.kind}-${item.id}`} className="group flex items-center gap-3 py-2.5">
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{item.title}</span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {item.meta}
                            {item.detail ? ` — ${item.detail}` : ""}
                          </span>
                        </span>
                        {typeof item.money === "number" && item.money > 0 && (
                          <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
                            {formatMoney(item.money)}
                          </span>
                        )}
                        <button
                          onClick={() => remove(item)}
                          title="Remove from Programme Assets"
                          className={cn(
                            "shrink-0 cursor-pointer rounded-md p-1.5 text-gold transition-colors",
                            "hover:bg-gold/10",
                          )}
                        >
                          <Star className="size-4 fill-current" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  {group.list.length > 8 && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      + {group.list.length - 8} more…
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
        </div>
      )}
    </div>
  );
}
