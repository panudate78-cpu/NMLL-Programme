CREATE TABLE `activity` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`action` text NOT NULL,
	`entity` text NOT NULL,
	`entity_id` integer,
	`label` text DEFAULT '' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `activity_created_idx` ON `activity` (`created_at`);--> statement-breakpoint
CREATE TABLE `documents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`year` integer,
	`document_type` text DEFAULT 'newspaper' NOT NULL,
	`contributor` text DEFAULT '' NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`filepath` text DEFAULT '' NOT NULL,
	`original_filename` text DEFAULT '',
	`mime_type` text DEFAULT '',
	`include_in_programme` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `documents_type_idx` ON `documents` (`document_type`);--> statement-breakpoint
CREATE INDEX `documents_year_idx` ON `documents` (`year`);--> statement-breakpoint
CREATE TABLE `media` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`filename` text NOT NULL,
	`original_filename` text DEFAULT '' NOT NULL,
	`mime_type` text DEFAULT 'application/octet-stream' NOT NULL,
	`size` integer DEFAULT 0 NOT NULL,
	`kind` text DEFAULT 'image' NOT NULL,
	`width` integer,
	`height` integer,
	`uploaded_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `media_filename_idx` ON `media` (`filename`);--> statement-breakpoint
CREATE TABLE `people` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`first_name` text NOT NULL,
	`last_name` text DEFAULT '' NOT NULL,
	`years_involved` text DEFAULT '' NOT NULL,
	`role` text DEFAULT 'Player' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`include_in_programme` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `people_role_idx` ON `people` (`role`);--> statement-breakpoint
CREATE INDEX `people_last_idx` ON `people` (`last_name`);--> statement-breakpoint
CREATE TABLE `photos` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`year` integer,
	`decade` text DEFAULT '' NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`tags` text DEFAULT '' NOT NULL,
	`people` text DEFAULT '' NOT NULL,
	`teams` text DEFAULT '' NOT NULL,
	`contributor` text DEFAULT '' NOT NULL,
	`filepath` text DEFAULT '' NOT NULL,
	`original_filename` text DEFAULT '',
	`mime_type` text DEFAULT '',
	`featured` integer DEFAULT false NOT NULL,
	`include_in_programme` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `photos_decade_idx` ON `photos` (`decade`);--> statement-breakpoint
CREATE INDEX `photos_year_idx` ON `photos` (`year`);--> statement-breakpoint
CREATE INDEX `photos_programme_idx` ON `photos` (`include_in_programme`);--> statement-breakpoint
CREATE TABLE `programme_pages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`programme_id` integer NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`page_type` text DEFAULT 'welcome' NOT NULL,
	`title` text DEFAULT '' NOT NULL,
	`subtitle` text DEFAULT '' NOT NULL,
	`generated_from` text DEFAULT '' NOT NULL,
	`show_page_number` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`programme_id`) REFERENCES `programmes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `programme_pages_programme_idx` ON `programme_pages` (`programme_id`,`position`);--> statement-breakpoint
CREATE TABLE `programme_sections` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`page_id` integer NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`kind` text NOT NULL,
	`data` text DEFAULT '{}' NOT NULL,
	FOREIGN KEY (`page_id`) REFERENCES `programme_pages`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `programme_sections_page_idx` ON `programme_sections` (`page_id`,`position`);--> statement-breakpoint
CREATE TABLE `programmes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`subtitle` text DEFAULT '' NOT NULL,
	`year` integer DEFAULT 2028 NOT NULL,
	`edition` text DEFAULT '50th Anniversary' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `sponsors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`business_name` text NOT NULL,
	`contact_name` text DEFAULT '' NOT NULL,
	`email` text DEFAULT '' NOT NULL,
	`phone` text DEFAULT '' NOT NULL,
	`sponsorship_package` text DEFAULT 'Bronze' NOT NULL,
	`amount` integer DEFAULT 0 NOT NULL,
	`paid` integer DEFAULT false NOT NULL,
	`advert_received` integer DEFAULT false NOT NULL,
	`logo` text DEFAULT '' NOT NULL,
	`website` text DEFAULT '' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`include_in_programme` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `sponsors_package_idx` ON `sponsors` (`sponsorship_package`);--> statement-breakpoint
CREATE TABLE `stories` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`year` integer,
	`submitted_by` text DEFAULT '' NOT NULL,
	`story_text` text DEFAULT '' NOT NULL,
	`featured` integer DEFAULT false NOT NULL,
	`include_in_programme` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `stories_year_idx` ON `stories` (`year`);--> statement-breakpoint
CREATE TABLE `timeline_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`year` integer NOT NULL,
	`month` integer,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`decade` text NOT NULL,
	`source` text DEFAULT '',
	`featured` integer DEFAULT false NOT NULL,
	`include_in_programme` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `timeline_year_idx` ON `timeline_events` (`year`);--> statement-breakpoint
CREATE INDEX `timeline_decade_idx` ON `timeline_events` (`decade`);