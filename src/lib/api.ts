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

export async function logActivity(
  action: "created" | "updated" | "deleted" | "generated" | "exported" | "seeded" | "reviewed",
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
