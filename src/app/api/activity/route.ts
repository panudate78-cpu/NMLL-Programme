import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { activity } from "@/db/schema";
import { ok } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await getDb();
  const rows = await db.select().from(activity).orderBy(desc(activity.createdAt)).limit(40);
  return ok(rows);
}
