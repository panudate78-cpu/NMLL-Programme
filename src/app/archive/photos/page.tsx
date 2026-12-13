import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { photos } from "@/db/schema";
import { EntityView } from "@/components/archive/EntityView";
import { ENTITY_CONFIGS } from "@/lib/entities";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata = { title: "Photographs — NMLL Archive" };

export default function PhotosPage() {
  ensureSeeded();
  const rows = db.select().from(photos).orderBy(desc(photos.year), desc(photos.createdAt)).all();
  return (
    <Suspense>
      <EntityView config={ENTITY_CONFIGS.photos} rows={rows as unknown as Record<string, unknown>[]} />
    </Suspense>
  );
}
