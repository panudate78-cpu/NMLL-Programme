import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { stories } from "@/db/schema";
import { EntityView } from "@/components/archive/EntityView";
import { ENTITY_CONFIGS } from "@/lib/entities";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata = { title: "Stories — NMLL Archive" };

export default async function StoriesPage() {
  const db = await getDb();
  await ensureSeeded();
  const rows = await db.select().from(stories).orderBy(desc(stories.createdAt));
  return (
    <Suspense>
      <EntityView config={ENTITY_CONFIGS.stories} rows={rows as unknown as Record<string, unknown>[]} />
    </Suspense>
  );
}
