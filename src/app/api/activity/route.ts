import { desc } from "drizzle-orm";
import { db } from "@/db";
import { activity } from "@/db/schema";
import { ok } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = db.select().from(activity).orderBy(desc(activity.createdAt)).limit(40).all();
  return ok(rows);
}
