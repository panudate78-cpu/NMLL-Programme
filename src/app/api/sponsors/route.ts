import { getDb } from "@/db";
import { sponsors } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await getDb();
  const rows = await db
    .select()
    .from(sponsors)
    .orderBy(sponsors.sponsorshipPackage, sponsors.businessName);
  return ok(rows);
}

export async function POST(req: Request) {
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const businessName = String(body.businessName ?? "").trim();
    if (!businessName) return fail("Business name is required");
    const db = await getDb();
    const inserted = (
      await db
        .insert(sponsors)
        .values({
          businessName,
          contactName: String(body.contactName ?? ""),
          email: String(body.email ?? ""),
          phone: String(body.phone ?? ""),
          sponsorshipPackage: String(body.sponsorshipPackage ?? "Bronze"),
          amount: Number(body.amount ?? 0) || 0,
          paid: Boolean(body.paid),
          advertReceived: Boolean(body.advertReceived),
          logo: String(body.logo ?? ""),
          website: String(body.website ?? ""),
          notes: String(body.notes ?? ""),
          includeInProgramme: Boolean(body.includeInProgramme),
          visibility: String(body.visibility ?? "admin_only"),
        })
        .returning()
    )[0];
    await logActivity("created", "sponsor", inserted.id, inserted.businessName);
    return ok(inserted, 201);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Failed to create sponsor", 500);
  }
}
