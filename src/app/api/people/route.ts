import { db } from "@/db";
import { people } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = db
    .select()
    .from(people)
    .orderBy(people.lastName, people.firstName)
    .all();
  return ok(rows);
}

export async function POST(req: Request) {
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const firstName = String(body.firstName ?? "").trim();
    if (!firstName) return fail("First name is required");
    const inserted = db
      .insert(people)
      .values({
        firstName,
        lastName: String(body.lastName ?? "").trim(),
        yearsInvolved: String(body.yearsInvolved ?? ""),
        role: String(body.role ?? "Player"),
        notes: String(body.notes ?? ""),
        includeInProgramme: Boolean(body.includeInProgramme),
      })
      .returning()
      .get();
    logActivity("created", "person", inserted.id, `${inserted.firstName} ${inserted.lastName}`.trim());
    return ok(inserted, 201);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Failed to create person", 500);
  }
}
