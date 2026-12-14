import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { rsvpInterest } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

/**
 * Public sign-up for the "notify me when the Summer 2028 date is announced"
 * list (POST is proxy-exempt; GET stays admin-only). Duplicate sign-ups are
 * silent no-ops so the endpoint never reveals whether an address is listed.
 */
export async function POST(req: Request) {
  try {
    const body = await readJson<Record<string, unknown>>(req);
    // Honeypot: hidden field humans leave empty. Bots that fill it get a
    // fake success and nothing is stored.
    if (String(body.website ?? "").trim() !== "") return ok({ ok: true });
    const email = String(body.email ?? "")
      .trim()
      .toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter a valid email address");
    const db = await getDb();
    const inserted = (
      await db.insert(rsvpInterest).values({ email }).onConflictDoNothing().returning()
    )[0];
    // Only log genuine new sign-ups (conflicts return no row).
    if (inserted) await logActivity("created", "rsvp", inserted.id, email);
    return ok({ ok: true }, 201);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Sign-up failed", 500);
  }
}

export async function GET() {
  const db = await getDb();
  const rows = await db.select().from(rsvpInterest).orderBy(desc(rsvpInterest.createdAt));
  return ok(rows);
}
