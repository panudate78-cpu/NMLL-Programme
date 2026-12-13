import { getDb } from "@/db";
import { programmes } from "@/db/schema";
import { fail, logActivity, ok, readJson } from "@/lib/api";
import { addPage, addSection, listProgrammes } from "@/lib/programme/store";
import { defaultSection } from "@/lib/programme/sections";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  return ok(await listProgrammes());
}

export async function POST(req: Request) {
  try {
    const body = await readJson<Record<string, unknown>>(req);
    const title = String(body.title ?? "").trim() || "50th Anniversary Programme";
    const db = await getDb();
    const created = (
      await db
        .insert(programmes)
        .values({
          title,
          subtitle: String(body.subtitle ?? ""),
          year: Number(body.year) || 2028,
          edition: String(body.edition ?? "50th Anniversary"),
        })
        .returning()
    )[0];

    // Every new programme starts with a cover so it is never a blank canvas.
    const cover = await addPage({
      programmeId: created.id,
      pageType: "cover",
      title: "Front Cover",
      generatedFrom: "cover",
    });
    await addSection(cover.id, defaultSection("crest"));
    await addSection(cover.id, defaultSection("text"));

    await logActivity("created", "programme", created.id, title);
    return ok(created, 201);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Failed to create programme", 500);
  }
}
