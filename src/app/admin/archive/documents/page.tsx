import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { documents } from "@/db/schema";
import { EntityView } from "@/components/archive/EntityView";
import { ENTITY_CONFIGS } from "@/lib/entities";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata = { title: "Documents — NMLL Archive" };

export default async function DocumentsPage() {
  const db = await getDb();
  await ensureSeeded();
  const rows = await db.select().from(documents).orderBy(desc(documents.year), desc(documents.createdAt));
  return (
    <Suspense>
      <EntityView config={ENTITY_CONFIGS.documents} rows={rows as unknown as Record<string, unknown>[]} />
    </Suspense>
  );
}
