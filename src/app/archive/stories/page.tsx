import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { stories } from "@/db/schema";
import { EntityView } from "@/components/archive/EntityView";
import { ENTITY_CONFIGS } from "@/lib/entities";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata = { title: "Stories — NMLL Archive" };

export default function StoriesPage() {
  ensureSeeded();
  const rows = db.select().from(stories).orderBy(desc(stories.createdAt)).all();
  return (
    <Suspense>
      <EntityView config={ENTITY_CONFIGS.stories} rows={rows as unknown as Record<string, unknown>[]} />
    </Suspense>
  );
}
