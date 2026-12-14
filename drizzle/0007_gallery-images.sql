CREATE TABLE "gallery_images" (
	"id" serial PRIMARY KEY NOT NULL,
	"filepath" text DEFAULT '' NOT NULL,
	"created_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL
);
