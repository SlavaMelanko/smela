CREATE TABLE "workshop_maps" (
	"workshop_id" bigint PRIMARY KEY NOT NULL,
	"title" varchar(255),
	"image_urls" text[] DEFAULT '{}'::text[] NOT NULL,
	"rating" real,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL
);
