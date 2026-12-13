import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { programmes } from "@/db/schema";
import { fail, logActivity, ok } from "@/lib/api";
import { getPages } from "@/lib/programme/store";
import { resolvePages } from "@/lib/programme/resolve";
import { renderProgrammePdf } from "@/lib/programme/pdf";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const db = await getDb();
  const rows = await db.select().from(programmes).where(eq(programmes.id, Number(id))).limit(1);
  const programme = rows[0];
  if (!programme) return fail("Not found", 404);

  try {
    const pages = await getPages(programme.id);
    const resolved = await resolvePages(pages);
    const buffer = await renderProgrammePdf(resolved, {
      title: programme.title,
      edition: programme.edition,
      year: programme.year,
      subtitle: programme.subtitle,
    });

    await logActivity("exported", "programme", programme.id, `${buffer.length} bytes`);

    const url = new URL(req.url);
    const inline = url.searchParams.get("inline") === "1";
    const filename = `${programme.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-${programme.year}.pdf`;

    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${filename}"`,
        "Content-Length": String(buffer.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    console.error("PDF export failed", e);
    return ok(
      { error: "PDF export failed", detail: e instanceof Error ? e.message : String(e) },
      500,
    );
  }
}
