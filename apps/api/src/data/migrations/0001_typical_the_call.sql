ALTER TYPE "public"."token_type" ADD VALUE 'steam_connect';--> statement-breakpoint
CREATE TABLE "steam_accounts" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"steam_id" varchar(20) NOT NULL,
	"persona_name" varchar(255) NOT NULL,
	"avatar_hash" varchar(40) NOT NULL,
	"account_created_at" timestamp with time zone,
	"connected_at" timestamp with time zone DEFAULT now() NOT NULL,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "steam_accounts_steam_id_unique" UNIQUE("steam_id")
);
--> statement-breakpoint
ALTER TABLE "steam_accounts" ADD CONSTRAINT "steam_accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;