"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Camera, FileText, HeartHandshake, Ticket, UserSquare2, ScrollText, CornerDownLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface Hit {
  kind: string;
  id: number;
  title: string;
  subtitle: string;
  href: string;
}

const KIND_META: Record<string, { label: string; icon: React.ReactNode }> = {
  photos: { label: "Photograph", icon: <Camera size={13} /> },
  people: { label: "Person", icon: <UserSquare2 size={13} /> },
  documents: { label: "Document", icon: <FileText size={13} /> },
  stories: { label: "Story", icon: <HeartHandshake size={13} /> },
  sponsors: { label: "Sponsor", icon: <Ticket size={13} /> },
  timeline: { label: "Event", icon: <ScrollText size={13} /> },
};

export function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Hit[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const router = useRouter();
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!query.trim()) return;
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results ?? []);
        setActive(0);
      } catch {
        setResults([]);
      }
    }, 180);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function go(hit: Hit) {
    setOpen(false);
    setQuery("");
    router.push(hit.href);
  }

  return (
    <div ref={boxRef} className="relative w-full max-w-xl">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => {
          const v = e.target.value;
          setQuery(v);
          setOpen(true);
          if (!v.trim()) setResults([]);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && results[active]) {
            go(results[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        placeholder="Search photographs, people, stories, sponsors, documents, events…"
        className="h-9 w-full rounded-lg border border-input bg-background pr-16 pl-9 text-sm placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/25 focus:outline-none"
      />
      <kbd className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground sm:block">
        ⌘K
      </kbd>

      {open && query.trim() && (
        <div className="absolute top-full left-0 z-50 mt-2 max-h-96 w-full overflow-y-auto rounded-lg border border-border bg-card shadow-2xl">
          {results.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-muted-foreground">
              No matches for “{query}”.
            </div>
          ) : (
            <div className="p-1.5">
              {results.map((hit, i) => {
                const meta = KIND_META[hit.kind] ?? { label: hit.kind, icon: null };
                return (
                  <button
                    key={`${hit.kind}-${hit.id}`}
                    onClick={() => go(hit)}
                    onMouseEnter={() => setActive(i)}
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left transition-colors",
                      i === active ? "bg-secondary" : "hover:bg-secondary/60",
                    )}
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                      {meta.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{hit.title}</span>
                      {hit.subtitle && (
                        <span className="block truncate text-xs text-muted-foreground">{hit.subtitle}</span>
                      )}
                    </span>
                    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {meta.label}
                    </span>
                    {i === active && <CornerDownLeft className="size-3.5 shrink-0 text-muted-foreground" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
