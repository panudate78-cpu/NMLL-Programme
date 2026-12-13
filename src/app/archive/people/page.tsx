import { Suspense } from "react";
import { db } from "@/db";
import { people } from "@/db/schema";
import { EntityView } from "@/components/archive/EntityView";
import { ENTITY_CONFIGS } from "@/lib/entities";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata = { title: "People — NMLL Archive" };

export default function PeoplePage() {
  ensureSeeded();
  const rows = db.select().from(people).orderBy(people.lastName, people.firstName).all();
  return (
    <Suspense>
      <EntityView config={ENTITY_CONFIGS.people} rows={rows as unknown as Record<string, unknown>[]} />
    </Suspense>
  );
}
