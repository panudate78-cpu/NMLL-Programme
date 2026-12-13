CREATE TABLE "activity" (
	"id" serial PRIMARY KEY NOT NULL,
	"action" text NOT NULL,
	"entity" text NOT NULL,
	"entity_id" integer,
	"label" text DEFAULT '' NOT NULL,
	"created_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL
);
--> statement-breakpoint
CREATE TABLE "documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"year" integer,
	"document_type" text DEFAULT 'newspaper' NOT NULL,
	"contributor" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"filepath" text DEFAULT '' NOT NULL,
	"original_filename" text DEFAULT '',
	"mime_type" text DEFAULT '',
	"include_in_programme" boolean DEFAULT false NOT NULL,
	"visibility" text DEFAULT 'admin_only' NOT NULL,
	"created_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL,
	"updated_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" serial PRIMARY KEY NOT NULL,
	"filename" text NOT NULL,
	"original_filename" text DEFAULT '' NOT NULL,
	"mime_type" text DEFAULT 'application/octet-stream' NOT NULL,
	"size" integer DEFAULT 0 NOT NULL,
	"kind" text DEFAULT 'image' NOT NULL,
	"width" integer,
	"height" integer,
	"uploaded_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL
);
--> statement-breakpoint
CREATE TABLE "people" (
	"id" serial PRIMARY KEY NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text DEFAULT '' NOT NULL,
	"years_involved" text DEFAULT '' NOT NULL,
	"role" text DEFAULT 'Player' NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"include_in_programme" boolean DEFAULT false NOT NULL,
	"visibility" text DEFAULT 'admin_only' NOT NULL,
	"created_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL,
	"updated_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL
);
--> statement-breakpoint
CREATE TABLE "photos" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"year" integer,
	"decade" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"tags" text DEFAULT '' NOT NULL,
	"people" text DEFAULT '' NOT NULL,
	"teams" text DEFAULT '' NOT NULL,
	"contributor" text DEFAULT '' NOT NULL,
	"filepath" text DEFAULT '' NOT NULL,
	"original_filename" text DEFAULT '',
	"mime_type" text DEFAULT '',
	"featured" boolean DEFAULT false NOT NULL,
	"include_in_programme" boolean DEFAULT false NOT NULL,
	"visibility" text DEFAULT 'admin_only' NOT NULL,
	"created_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL,
	"updated_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL
);
--> statement-breakpoint
CREATE TABLE "programme_pages" (
	"id" serial PRIMARY KEY NOT NULL,
	"programme_id" integer NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"page_type" text DEFAULT 'welcome' NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"subtitle" text DEFAULT '' NOT NULL,
	"generated_from" text DEFAULT '' NOT NULL,
	"show_page_number" boolean DEFAULT true NOT NULL,
	"created_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL,
	"updated_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL
);
--> statement-breakpoint
CREATE TABLE "programme_sections" (
	"id" serial PRIMARY KEY NOT NULL,
	"page_id" integer NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"kind" text NOT NULL,
	"data" text DEFAULT '{}' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "programmes" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"subtitle" text DEFAULT '' NOT NULL,
	"year" integer DEFAULT 2028 NOT NULL,
	"edition" text DEFAULT '50th Anniversary' NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"created_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL,
	"updated_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sponsors" (
	"id" serial PRIMARY KEY NOT NULL,
	"business_name" text NOT NULL,
	"contact_name" text DEFAULT '' NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"sponsorship_package" text DEFAULT 'Bronze' NOT NULL,
	"amount" integer DEFAULT 0 NOT NULL,
	"paid" boolean DEFAULT false NOT NULL,
	"advert_received" boolean DEFAULT false NOT NULL,
	"logo" text DEFAULT '' NOT NULL,
	"website" text DEFAULT '' NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"include_in_programme" boolean DEFAULT false NOT NULL,
	"visibility" text DEFAULT 'admin_only' NOT NULL,
	"created_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL,
	"updated_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stories" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"year" integer,
	"submitted_by" text DEFAULT '' NOT NULL,
	"story_text" text DEFAULT '' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"include_in_programme" boolean DEFAULT false NOT NULL,
	"visibility" text DEFAULT 'admin_only' NOT NULL,
	"created_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL,
	"updated_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL
);
--> statement-breakpoint
CREATE TABLE "submissions" (
	"id" serial PRIMARY KEY NOT NULL,
	"type" text DEFAULT 'document' NOT NULL,
	"contributor_name" text DEFAULT '' NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"year" integer,
	"title" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"file_path" text DEFAULT '' NOT NULL,
	"original_filename" text DEFAULT '',
	"mime_type" text DEFAULT '',
	"video_url" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"review_notes" text DEFAULT '' NOT NULL,
	"result_entity" text DEFAULT '' NOT NULL,
	"result_id" integer,
	"created_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL,
	"reviewed_at" integer
);
--> statement-breakpoint
CREATE TABLE "timeline_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"year" integer NOT NULL,
	"month" integer,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"decade" text NOT NULL,
	"source" text DEFAULT '',
	"featured" boolean DEFAULT false NOT NULL,
	"include_in_programme" boolean DEFAULT false NOT NULL,
	"visibility" text DEFAULT 'admin_only' NOT NULL,
	"created_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL,
	"updated_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL
);
--> statement-breakpoint
CREATE TABLE "videos" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"year" integer,
	"description" text DEFAULT '' NOT NULL,
	"url" text DEFAULT '' NOT NULL,
	"contributor" text DEFAULT '' NOT NULL,
	"visibility" text DEFAULT 'admin_only' NOT NULL,
	"created_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL,
	"updated_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL
);
--> statement-breakpoint
ALTER TABLE "programme_pages" ADD CONSTRAINT "programme_pages_programme_id_programmes_id_fk" FOREIGN KEY ("programme_id") REFERENCES "public"."programmes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "programme_sections" ADD CONSTRAINT "programme_sections_page_id_programme_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."programme_pages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "activity_created_idx" ON "activity" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "documents_type_idx" ON "documents" USING btree ("document_type");--> statement-breakpoint
CREATE INDEX "documents_year_idx" ON "documents" USING btree ("year");--> statement-breakpoint
CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");--> statement-breakpoint
CREATE INDEX "people_role_idx" ON "people" USING btree ("role");--> statement-breakpoint
CREATE INDEX "people_last_idx" ON "people" USING btree ("last_name");--> statement-breakpoint
CREATE INDEX "photos_decade_idx" ON "photos" USING btree ("decade");--> statement-breakpoint
CREATE INDEX "photos_year_idx" ON "photos" USING btree ("year");--> statement-breakpoint
CREATE INDEX "photos_programme_idx" ON "photos" USING btree ("include_in_programme");--> statement-breakpoint
CREATE INDEX "programme_pages_programme_idx" ON "programme_pages" USING btree ("programme_id","position");--> statement-breakpoint
CREATE INDEX "programme_sections_page_idx" ON "programme_sections" USING btree ("page_id","position");--> statement-breakpoint
CREATE INDEX "sponsors_package_idx" ON "sponsors" USING btree ("sponsorship_package");--> statement-breakpoint
CREATE INDEX "stories_year_idx" ON "stories" USING btree ("year");--> statement-breakpoint
CREATE INDEX "submissions_status_idx" ON "submissions" USING btree ("status");--> statement-breakpoint
CREATE INDEX "submissions_created_idx" ON "submissions" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "timeline_year_idx" ON "timeline_events" USING btree ("year");--> statement-breakpoint
CREATE INDEX "timeline_decade_idx" ON "timeline_events" USING btree ("decade");--> statement-breakpoint
CREATE INDEX "videos_year_idx" ON "videos" USING btree ("year");