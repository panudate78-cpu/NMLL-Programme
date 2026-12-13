ALTER TABLE "photos" ADD COLUMN "source_submission_id" integer;--> statement-breakpoint
ALTER TABLE "submissions" ADD COLUMN "timeline_event_id" integer;