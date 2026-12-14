ALTER TABLE "rsvp_interest" ADD COLUMN "name" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "rsvp_interest" ADD COLUMN "connections" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "rsvp_interest" ADD COLUMN "era" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "rsvp_interest" ADD COLUMN "group_size" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "rsvp_interest" ADD COLUMN "consent" integer DEFAULT 0 NOT NULL;