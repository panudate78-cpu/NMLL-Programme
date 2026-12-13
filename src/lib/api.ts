import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { activity } from "@/db/schema";

export function ok<T>(data: T, init?: ResponseInit | number) {
  return NextResponse.json(data, typeof init === "number" ? { status: init } : init);
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T> {
  const text = await req.text();
  if (!text) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error("Invalid JSON body");
  }
}

/** Parse a multipart/form-data body: string fields plus an optional `file`. */
export async function readMultipart(
  req: Request,
): Promise<{ fields: Record<string, string>; file: File | null }> {
  const form = await req.formData();
  const fields: Record<string, string> = {};
  for (const [k, v] of form.entries()) if (typeof v === "string") fields[k] = v;
  const f = form.get("file");
  return { fields, file: f instanceof File && f.size > 0 ? f : null };
}

/** True when the request body is multipart/form-data. */
export function isMultipart(req: Request): boolean {
  return (req.headers.get("content-type") ?? "").includes("multipart/form-data");
}

export async function logActivity(
  action: "created" | "updated" | "deleted" | "generated" | "exported" | "seeded" | "reviewed" | "added",
  entity: string,
  entityId: number | null,
  label: string,
): Promise<void> {
  try {
    const db = await getDb();
    await db.insert(activity).values({ action, entity, entityId, label });
  } catch {
    // Activity logging must never break the main operation.
  }
}
