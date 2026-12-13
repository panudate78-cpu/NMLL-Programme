/**
 * No demo seeding.
 *
 * The archive starts empty and only ever contains real, factual content
 * entered by the club — no placeholder images, no generated stories and no
 * sample records. `ensureSeeded()` is kept as a no-op so existing call
 * sites (dashboard, archive pages, programme queries) stay idempotent.
 *
 * If an earlier build wrote sample data into a database, clear it with
 * scripts/purge-demo-content.sql.
 */
export async function ensureSeeded(): Promise<boolean> {
  return false;
}
