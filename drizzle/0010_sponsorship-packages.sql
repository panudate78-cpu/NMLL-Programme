CREATE TABLE "sponsorship_packages" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"price" integer DEFAULT 0 NOT NULL,
	"benefits" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL,
	"updated_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL
);
