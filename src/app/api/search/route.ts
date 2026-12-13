import { ok } from "@/lib/api";
import { searchAll } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q") ?? "";
  return ok({ query: q, results: await searchAll(q) });
}
