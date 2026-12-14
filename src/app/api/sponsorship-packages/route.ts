import { getDb } from "@/db";
import { sponsorshipPackages } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await getDb();
  const rows = await db
    .select()
    .from(sponsorshipPackages)
    .orderBy(sponsorshipPackages.sortOrder, sponsorshipPackages.name);
  return ok(rows);
}

export async function POST(req: Request) {
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const name = String(body.name ?? "").trim();
    if (!name) return fail("Name is required");
    // Money arrives in pence (the form dialog converts £ → pence).
    const price = Math.max(0, Math.round(Number(body.price ?? 0) || 0));
    const db = await getDb();
    const inserted = (
      await db
        .insert(sponsorshipPackages)
        .values({
          name,
          price,
          benefits: String(body.benefits ?? ""),
          published: body.published === true ? 1 : 0,
          sortOrder: Number(body.sortOrder) || 0,
        })
        .returning()
    )[0];
    await logActivity("created", "sponsor", inserted.id, `${inserted.name} package`);
    return ok(inserted, 201);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Failed to create package", 500);
  }
}
