import { eq } from "drizzle-orm";
import { db } from "@/db";
import { programmes } from "@/db/schema";
import { fail, logActivity } from "@/lib/api";
import { getPages } from "@/lib/programme/store";
import { resolvePages } from "@/lib/programme/resolve";
import { renderProgrammePdf } from "@/lib/programme/pdf";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const programme = db.select().from(programmes).where(eq(programmes.id, Number(id))).get();
  if (!programme) return fail("Not found", 404);

  try {
    const pages = resolvePages(getPages(programme.id));
    if (!pages.length) return fail("This programme has no pages yet.", 400);
    const buffer = await renderProgrammePdf(pages, {
      title: programme.title,
      subtitle: programme.subtitle,
      edition: programme.edition,
      year: programme.year,
    });

    const url = new URL(req.url);
    const inline = url.searchParams.get("inline") === "1";
    const filename = `${slugify(programme.title) || "programme"}-${programme.year}.pdf`;

    logActivity("exported", "programme", programme.id, filename);

    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    console.error("PDF export failed", e);
    return fail(e instanceof Error ? e.message : "PDF export failed", 500);
  }
}
