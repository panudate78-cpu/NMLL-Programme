import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { submissions } from "@/db/schema";
import { SubmissionsQueue } from "@/components/admin/SubmissionsQueue";

export const dynamic = "force-dynamic";

export const metadata = { title: "Submissions — NMLL Archive" };

export default async function SubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const db = await getDb();
  const { status } = await searchParams;
  const rows = await db
    .select()
    .from(submissions)
    .where(status && ["pending", "approved", "rejected"].includes(status) ? eq(submissions.status, status) : undefined)
    .orderBy(desc(submissions.createdAt));

  const counts = { pending: 0, approved: 0, rejected: 0 };
  for (const r of await db.select({ status: submissions.status }).from(submissions)) {
    if (r.status in counts) counts[r.status as keyof typeof counts]++;
  }

  return (
    <Suspense>
      <SubmissionsQueue rows={rows as unknown as Record<string, unknown>[]} counts={counts} />
    </Suspense>
  );
}
