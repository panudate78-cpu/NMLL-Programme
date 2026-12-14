import { desc } from "drizzle-orm";
import { Mail } from "lucide-react";
import { getDb } from "@/db";
import { rsvpInterest } from "@/db/schema";
import { PageHeader } from "@/components/archive/PageHeader";
import { RsvpList } from "@/components/admin/RsvpList";

export const dynamic = "force-dynamic";

/**
 * RSVPs: emails waiting for the Summer 2028 date announcement (public sign-ups
 * from the Contact page plus manual additions). CSV export lives in the list.
 */
export default async function AdminRsvpsPage() {
  const db = await getDb();
  const rows = await db.select().from(rsvpInterest).orderBy(desc(rsvpInterest.createdAt));
  return (
    <div className="space-y-6">
      <PageHeader
        icon={Mail}
        title="RSVPs"
        description="Interest registrations for the Summer 2028 celebration — name, connection to NMLL, era and likely group size for planning the day. Download the CSV for milestone updates."
        count={rows.length}
      />
      <RsvpList initialRows={rows} />
    </div>
  );
}
