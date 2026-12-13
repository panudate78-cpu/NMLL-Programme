import { getDb } from "@/db";
import { timelineEvents } from "@/db/schema";
import { PageHeader } from "@/components/archive/PageHeader";
import { TimelineView } from "@/components/archive/TimelineView";
import { ENTITY_CONFIGS } from "@/lib/entities";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export const metadata = { title: "Timeline — NMLL Archive" };

export default async function TimelinePage() {
  const db = await getDb();
  await ensureSeeded();
  const rows = await db.select().from(timelineEvents);
  const config = ENTITY_CONFIGS.timeline;

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        icon={config.icon}
        title="Timeline"
        description="The club's chronology, 1978 to today. Click any entry to open it — every event here can be generated into programme timeline pages."
        count={rows.length}
      />
      <div className="min-h-0 flex-1">
        <TimelineView rows={rows as unknown as Record<string, unknown>[]} />
      </div>
    </div>
  );
}
