import { getDb } from "@/db";
import { sponsors } from "@/db/schema";
import { fail, isMultipart, logActivity, ok, readJson, readMultipart } from "@/lib/api";
import { saveUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

/** FormData sends checkboxes as "true"/"false" strings — Boolean("false") is true! */
const truthy = (v: unknown) => v === true || v === "true";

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
    let body: Record<string, unknown>;
    let logo = "";
    let amountPence: number;
    if (isMultipart(req)) {
      // The admin dialog posts multipart/form-data. Logo bytes arrive either
      // as a classic local `file`, or as a `filepath` URL already stored in
      // Vercel Blob (direct-to-storage upload).
      const { fields, file } = await readMultipart(req);
      body = fields;
      amountPence = Math.round(Number(fields.amount ?? 0) * 100) || 0;
      if (file) logo = (await saveUpload(file, "sponsors")).filename;
      else if (fields.filepath) logo = fields.filepath;
      else logo = fields.logo ?? "";
    } else {
      body = await readJson<Record<string, unknown>>(req);
      logo = String(body.logo ?? "");
      amountPence = Number(body.amount ?? 0) || 0;
    }
    const businessName = String(body.businessName ?? "").trim();
    if (!businessName) return fail("Business name is required");
    const db = await getDb();
    const inserted = (
      await db
        .insert(sponsors)
        .values({
          businessName,
          year:
            body.year === null || body.year === undefined || String(body.year).trim() === ""
              ? null
              : Number(body.year) || null,
          contactName: String(body.contactName ?? ""),
          email: String(body.email ?? ""),
          phone: String(body.phone ?? ""),
          sponsorshipPackage: String(body.sponsorshipPackage ?? "Bronze"),
          amount: amountPence,
          paid: truthy(body.paid),
          advertReceived: truthy(body.advertReceived),
          logo,
          website: String(body.website ?? ""),
          notes: String(body.notes ?? ""),
          includeInProgramme: truthy(body.includeInProgramme),
          currentKitSponsor: truthy(body.currentKitSponsor),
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
