-- Removes demo/sample seed content only: placeholder photos, generated
-- stories, invented timeline entries, people, documents, sponsors, the
-- demo programme and its pages, plus the activity log entries they
-- created. Real contributions (submissions) and video links are NOT
-- touched.
--
-- Run once against a database that previously ran the demo seed, e.g.:
--   psql "$DATABASE_URL" -f scripts/purge-demo-content.sql

BEGIN;

TRUNCATE TABLE
  programme_sections,
  programme_pages,
  programmes,
  activity,
  documents,
  stories,
  photos,
  people,
  sponsors,
  timeline_events
RESTART IDENTITY CASCADE;

COMMIT;
