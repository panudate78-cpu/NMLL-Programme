import "server-only";

import fs from "node:fs";
import path from "node:path";
import type { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite, type PgliteDatabase } from "drizzle-orm/pglite";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { migrate as migratePg } from "drizzle-orm/node-postgres/migrator";
import type { Pool } from "pg";
import * as schema from "./schema";

/**
 * Postgres everywhere — one dialect for local development and production.
 *
 *   - Production (Vercel + Neon): set DATABASE_URL to the Neon connection
 *     string. Migrations run automatically on first use.
 *   - Local development: embedded Postgres (PGlite, pure WASM — no install,
 *     no native build) persisted to data/nmll.pglite.
 *
 * The connection is fully lazy: nothing opens the database until the first
 * `getDb()` call, so merely importing this module (e.g. during `next build`)
 * never touches storage.
 */

const ROOT = process.cwd();
// Vercel's deployment filesystem is read-only (only /tmp is writable), so on
// Vercel any local storage must live there: PGlite for preview deployments
// and uploaded contribution files for production.
export const ON_VERCEL = Boolean(process.env.VERCEL);
export const DATA_DIR =
  process.env.NMLL_DATA_DIR ?? (ON_VERCEL ? "/tmp/nmll-data" : path.join(ROOT, "data"));
export const UPLOAD_DIR =
  process.env.NMLL_UPLOAD_DIR ?? (ON_VERCEL ? "/tmp/nmll-uploads" : path.join(ROOT, "uploads"));

const globalForDb = globalThis as typeof globalThis & {
  __nmllDb?: PgliteDatabase<typeof schema> | NodePgDatabase<typeof schema>;
  __nmllDbPromise?: Promise<PgliteDatabase<typeof schema> | NodePgDatabase<typeof schema>>;
  __nmllPool?: Pool;
  __nmllPglite?: PGlite;
  __nmllMigrated?: boolean;
};

export type Db = NonNullable<typeof globalForDb.__nmllDb>;

const databaseUrl = process.env.DATABASE_URL;

async function createConnection(): Promise<Db> {
  if (databaseUrl) {
    // Production: Neon (or any Postgres) via node-postgres. This branch must
    // never touch the local filesystem — on Vercel it is read-only, and an
    // unconditional mkdir here used to crash every database page with ENOENT
    // before the connection was ever attempted.
    const { Pool: PgPool } = await import("pg");
    const pool =
      globalForDb.__nmllPool ?? new PgPool({ connectionString: databaseUrl, max: 10 });
    globalForDb.__nmllPool = pool;
    return drizzlePg(pool, { schema });
  }

  // No DATABASE_URL. Local development uses embedded Postgres; on Vercel this
  // only happens for preview deployments, where an ephemeral database in /tmp
  // is acceptable. Production must have DATABASE_URL — fail loudly with a
  // clear message instead of serving an empty, vanishing database.
  if (process.env.VERCEL_ENV === "production") {
    throw new Error(
      "DATABASE_URL is missing or empty. Set it under Vercel → Project → Settings → Environment Variables, then redeploy.",
    );
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });

  // Local: embedded Postgres file.
  if (!globalForDb.__nmllPglite) {
    const { PGlite } = await import("@electric-sql/pglite");
    globalForDb.__nmllPglite = new PGlite(path.join(DATA_DIR, "nmll.pglite"));
  }
  return drizzlePglite(globalForDb.__nmllPglite, { schema });
}

function connection(): Promise<Db> {
  if (!globalForDb.__nmllDbPromise) {
    globalForDb.__nmllDbPromise = createConnection().then((d) => {
      globalForDb.__nmllDb = d;
      return d;
    });
  }
  return globalForDb.__nmllDbPromise;
}

/** Resolves the initialised database, running migrations on first use. */
export async function getDb(): Promise<Db> {
  const db = await connection();
  if (!globalForDb.__nmllMigrated) {
    const folder = path.join(ROOT, "drizzle");
    if (fs.existsSync(folder)) {
      if (databaseUrl) {
        await migratePg(db as NodePgDatabase<typeof schema>, { migrationsFolder: folder });
      } else {
        await migratePglite(db as PgliteDatabase<typeof schema>, { migrationsFolder: folder });
      }
    }
    globalForDb.__nmllMigrated = true;
  }
  return db;
}

/** Alias kept for call sites that want an explicit "ensure ready" step. */
export async function ensureMigrated(): Promise<Db> {
  return getDb();
}
