import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { videos } from "@/db/schema";
import { EntityView } from "@/components/archive/EntityView";

export const dynamic = "force-dynamic";

export const metadata = { title: "Videos — NMLL Archive" };

export default async function VideosPage() {
  const db = await getDb();
  const rows = await db.select().from(videos).orderBy(desc(videos.createdAt));
  return (
    <Suspense>
      <EntityView entityKey="videos" rows={rows as unknown as Record<string, unknown>[]} />
    </Suspense>
  );
}
