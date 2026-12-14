import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { galleryImages } from "@/db/schema";
import { fail, logActivity, ok } from "@/lib/api";
import { deleteUpload } from "@/lib/uploads";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(_req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const db = await getDb();
    const rows = await db
      .delete(galleryImages)
      .where(eq(galleryImages.id, Number(id)))
      .returning();
    if (!rows.length) return fail("Not found", 404);
    deleteUpload(rows[0].filepath); // fire-and-forget, dual blob/local
    await logActivity("deleted", "gallery", rows[0].id, "removed a picture from the website gallery");
    return ok({ ok: true });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Delete failed", 500);
  }
}
