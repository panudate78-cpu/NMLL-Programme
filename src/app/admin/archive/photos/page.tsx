import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { photos } from "@/db/schema";
import { EntityView } from "@/components/archive/EntityView";
import { ENTITY_CONFIGS } from "@/lib/entities";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata = { title: "Photographs — NMLL Archive" };

export default async function PhotosPage() {
  const db = await getDb();
  await ensureSeeded();
  const rows = await db.select().from(photos).orderBy(desc(photos.year), desc(photos.createdAt));
  return (
    <Suspense>
      <EntityView config={ENTITY_CONFIGS.photos} rows={rows as unknown as Record<string, unknown>[]} />
    </Suspense>
  );
}
