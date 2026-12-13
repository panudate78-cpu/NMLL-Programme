"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, FileText, HeartHandshake, ScrollText, Search, Ticket, UserSquare2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Hit {
  kind: string;
  id: number;
  title: string;
  subtitle: string;
  href: string;
}

const KINDS: { id: string; label: string; icon: React.ElementType }[] = [
  { id: "all", label: "Everything", icon: Search },
  { id: "photos", label: "Photographs", icon: Camera },
  { id: "timeline", label: "Timeline", icon: ScrollText },
  { id: "stories", label: "Stories", icon: HeartHandshake },
  { id: "people", label: "People", icon: UserSquare2 },
  { id: "sponsors", label: "Sponsors", icon: Ticket },
  { id: "documents", label: "Documents", icon: FileText },
];

export function LibrarySearch() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [results, setResults] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!query.trim()) return;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results ?? []);
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  const visible = kind === "all" ? results : results.filter((r) => r.kind === kind);

  return (
    <div>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
        <input
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!e.target.value.trim()) setResults([]);
          }}
          placeholder="Search the whole archive — photographs, people, documents, stories, sponsors, events…"
          className="h-14 w-full rounded-xl border border-input bg-card pr-4 pl-12 text-base shadow-sm placeholder:text-muted-foreground focus:border-ring focus:ring-4 focus:ring-ring/15 focus:outline-none"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <button
            key={k.id}
            onClick={() => setKind(k.id)}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              kind === k.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            <k.icon className="size-3.5" /> {k.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {!query.trim() ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Type to search across every record in the archive.
          </p>
        ) : loading && results.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">Searching…</p>
        ) : visible.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            No matches for “{query}”{kind !== "all" ? ` in ${KINDS.find((k) => k.id === kind)?.label}` : ""}.
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            {visible.map((hit) => (
              <li key={`${hit.kind}-${hit.id}`}>
                <button
                  onClick={() => router.push(hit.href)}
                  className="flex w-full cursor-pointer items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-secondary/60"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                    {(() => {
                      const meta = KINDS.find((k) => k.id === hit.kind);
                      const Icon = meta?.icon ?? Search;
                      return <Icon className="size-4" />;
                    })()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{hit.title}</span>
                    {hit.subtitle && (
                      <span className="block truncate text-xs text-muted-foreground">{hit.subtitle}</span>
                    )}
                  </span>
                  <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground capitalize">
                    {KINDS.find((k) => k.id === hit.kind)?.label ?? hit.kind}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
