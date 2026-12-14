CREATE TABLE "rsvp_interest" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"created_at" integer DEFAULT floor(extract(epoch from now()))::int NOT NULL,
	CONSTRAINT "rsvp_interest_email_unique" UNIQUE("email")
);
