import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { rsvpInterest } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Trim + cap free-text input so rows stay tidy and exportable. */
function clean(value: unknown, max: number) {
  return String(value ?? "")
    .trim()
    .slice(0, max);
}

/**
 * Public "register your interest" sign-up for the Summer 2028 anniversary
 * (POST is proxy-exempt; GET stays admin-only). Requires name, a valid email
 * and explicit consent; connection/era/group-size are optional context for
 * planning the day. Duplicate sign-ups are silent no-ops so the endpoint never
 * reveals whether an address is listed.
 */
export async function POST(req: Request) {
  try {
    const body = await readJson<Record<string, unknown>>(req);
    // Honeypot: hidden field humans leave empty. Bots that fill it get a
    // fake success and nothing is stored.
    if (clean(body.website, 200) !== "") return ok({ ok: true });
    const email = clean(body.email, 254).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter a valid email address");
    const name = clean(body.name, 100);
    if (name === "") return fail("Enter your name");
    if (body.consent !== true) return fail("Please tick the consent box so we can email you");
    const connections = clean(body.connections, 200);
    const era = clean(body.era, 40);
    const groupSize = clean(body.groupSize, 3);
    if (groupSize !== "" && (!/^\d+$/.test(groupSize) || Number(groupSize) < 1 || Number(groupSize) > 100)) {
      return fail("Enter a whole-number group estimate between 1 and 100");
    }
    const db = await getDb();
    const inserted = (
      await db
        .insert(rsvpInterest)
        .values({ email, name, connections, era, groupSize, consent: 1 })
        .onConflictDoNothing()
        .returning()
    )[0];
    // Only log genuine new sign-ups (conflicts return no row).
    if (inserted) await logActivity("created", "rsvp", inserted.id, `${name} <${email}>`);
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
