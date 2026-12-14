import { Suspense } from "react";
import { getDb } from "@/db";
import { sponsorshipPackages, sponsors } from "@/db/schema";
import { EntityView } from "@/components/archive/EntityView";
import { SponsorshipPackagesCard } from "@/components/archive/SponsorshipPackagesCard";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata = { title: "Sponsors — NMLL Archive" };

export default async function SponsorsPage() {
  const db = await getDb();
  await ensureSeeded();
  const rows = await db.select().from(sponsors).orderBy(sponsors.sponsorshipPackage, sponsors.businessName);
  const packages = await db
    .select()
    .from(sponsorshipPackages)
    .orderBy(sponsorshipPackages.sortOrder, sponsorshipPackages.name);
  return (
    <Suspense>
      <SponsorshipPackagesCard initialRows={packages as unknown as Record<string, unknown>[]} />
      <EntityView entityKey="sponsors" rows={rows as unknown as Record<string, unknown>[]} />
    </Suspense>
  );
}
