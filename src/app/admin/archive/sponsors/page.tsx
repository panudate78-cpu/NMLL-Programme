import { Suspense } from "react";
import { getDb } from "@/db";
import { sponsors } from "@/db/schema";
import { EntityView } from "@/components/archive/EntityView";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata = { title: "Sponsors — NMLL Archive" };

export default async function SponsorsPage() {
  const db = await getDb();
  await ensureSeeded();
  const rows = await db.select().from(sponsors).orderBy(sponsors.sponsorshipPackage, sponsors.businessName);
  return (
    <Suspense>
      <EntityView entityKey="sponsors" rows={rows as unknown as Record<string, unknown>[]} />
    </Suspense>
  );
}
