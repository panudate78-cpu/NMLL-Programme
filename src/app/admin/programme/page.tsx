import Link from "next/link";
import { desc } from "drizzle-orm";
import { BookOpen, FilePlus2, PenTool, Sparkles } from "lucide-react";
import { getDb } from "@/db";
import { programmePages, programmes } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { CreateProgrammeDialog } from "@/components/programme/CreateProgrammeDialog";
import { DeleteProgrammeButton } from "@/components/programme/DeleteProgrammeButton";
import { ensureSeeded } from "@/lib/seed";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Programme Builder — NMLL Archive" };

export default async function ProgrammeListPage() {
  const db = await getDb();
  await ensureSeeded();
  const rows = await db.select().from(programmes).orderBy(desc(programmes.updatedAt));

  const pageCounts = new Map<number, number>();
  for (const p of await db.select({ id: programmePages.id, programmeId: programmePages.programmeId }).from(programmePages)) {
    pageCounts.set(p.programmeId, (pageCounts.get(p.programmeId) ?? 0) + 1);
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Programme Builder</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Pages are generated from the archive, not drawn from scratch. Assemble decades, timelines, sponsors and
            memories into the 50th Anniversary programme.
          </p>
        </div>
        <CreateProgrammeDialog />
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((p) => (
          <div key={p.id} className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
            <Link href={`/admin/programme/${p.id}`} className="block">
            <div className="relative flex h-36 items-center justify-center overflow-hidden bg-navy-950">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(184,134,11,0.25),transparent_60%)]" />
              <div className="relative text-center">
                <div className="mx-auto flex size-12 items-center justify-center rounded-full border-2 border-gold font-display text-lg font-bold text-gold">
                  50
                </div>
                <div className="mt-2 px-6 font-display text-sm font-semibold text-white/90">{p.title}</div>
              </div>
              <div className="absolute top-3 right-3">
                <Badge variant={p.status === "ready" ? "success" : "gold"}>
                  {p.status === "ready" ? "Ready" : "Draft"}
                </Badge>
              </div>
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">{p.edition}</span>
                <span className="text-xs tabular-nums text-muted-foreground">
                  {pageCounts.get(p.id) ?? 0} pages
                </span>
              </div>
              {p.subtitle && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{p.subtitle}</p>}
              <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 text-[11px] text-muted-foreground">
                <span>Updated {formatDate(p.updatedAt)}</span>
                <span className="flex items-center gap-1 font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                  Open <PenTool className="size-3" />
                </span>
              </div>
            </div>
            </Link>
            <div className="flex justify-end border-t border-border px-3 py-1.5">
              <DeleteProgrammeButton id={p.id} title={p.title} />
            </div>
          </div>
        ))}

        <CreateProgrammeDialog
          trigger={
            <button className="flex min-h-48 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-card/50 p-6 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground">
              <FilePlus2 className="size-7" />
              <span className="text-sm font-medium">New programme</span>
              <span className="text-center text-xs">Start from a cover, then generate pages from the archive</span>
            </button>
          }
        />
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4 rounded-xl border border-gold/30 bg-gold/5 px-5 py-4 text-sm">
        <Sparkles className="size-4 shrink-0 text-gold-foreground" />
        <p className="flex-1 text-muted-foreground">
          <strong className="text-foreground">Auto page generation:</strong> one click pulls events, photographs and
          stories for a decade — or the whole sponsor list — and drafts the pages for you.
        </p>
        <Link href="/admin/programme-assets" className="flex items-center gap-1.5 font-medium text-primary">
          <BookOpen className="size-3.5" /> Review Programme Assets
        </Link>
      </div>
    </div>
  );
}
