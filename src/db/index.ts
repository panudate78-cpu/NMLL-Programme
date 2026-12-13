import "server-only";

import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "./schema";

/**
 * SQLite database lives on local disk (data/nmll.db). The SQLite file plus the
 * uploads directory are the two things that need backing up to preserve the
 * archive.
 */

const ROOT = process.cwd();
export const DATA_DIR = process.env.NMLL_DATA_DIR ?? path.join(ROOT, "data");
export const UPLOAD_DIR = process.env.NMLL_UPLOAD_DIR ?? path.join(ROOT, "uploads");

const DB_FILE = path.join(DATA_DIR, "nmll.db");

const globalForDb = globalThis as typeof globalThis & {
  __nmllSqlite?: Database.Database;
  __nmllDb?: BetterSQLite3Database<typeof schema>;
  __nmllMigrated?: boolean;
};

function createConnection() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const sqlite = new Database(DB_FILE);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("synchronous = NORMAL");
  return sqlite;
}

const sqlite = (globalForDb.__nmllSqlite ??= createConnection());

export const db = (globalForDb.__nmllDb ??= drizzle(sqlite, { schema }));

export function ensureMigrated() {
  if (globalForDb.__nmllMigrated) return;
  const folder = path.join(ROOT, "drizzle");
  if (fs.existsSync(folder)) {
    migrate(db, { migrationsFolder: folder });
  }
  globalForDb.__nmllMigrated = true;
}

ensureMigrated();

export { schema };
