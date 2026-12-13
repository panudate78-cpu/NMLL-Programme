import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { EntityView } from "@/components/archive/EntityView";
import { ENTITY_CONFIGS } from "@/lib/entities";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata = { title: "Documents — NMLL Archive" };

export default function DocumentsPage() {
  ensureSeeded();
  const rows = db.select().from(documents).orderBy(desc(documents.year), desc(documents.createdAt)).all();
  return (
    <Suspense>
      <EntityView config={ENTITY_CONFIGS.documents} rows={rows as unknown as Record<string, unknown>[]} />
    </Suspense>
  );
}
