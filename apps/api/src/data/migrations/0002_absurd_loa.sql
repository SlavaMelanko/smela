CREATE TABLE "match_players" (
	"match_id" uuid NOT NULL,
	"game_user_id" integer NOT NULL,
	"side" smallint NOT NULL,
	"steam_id" varchar(20),
	"nickname" varchar(255) NOT NULL,
	"kills" smallint NOT NULL,
	"deaths" smallint NOT NULL,
	"assists" smallint NOT NULL,
	"damage" integer NOT NULL,
	"headshot_kills" smallint NOT NULL,
	"mvps" smallint NOT NULL,
	"enemies_flashed" smallint NOT NULL,
	"utility_damage" integer NOT NULL,
	"rounds_3k" smallint NOT NULL,
	"rounds_4k" smallint NOT NULL,
	"rounds_5k" smallint NOT NULL,
	"clutch_kills" smallint NOT NULL,
	"first_kills" smallint NOT NULL,
	"pistol_kills" smallint NOT NULL,
	"sniper_kills" smallint NOT NULL,
	"blind_kills" smallint NOT NULL,
	"bomb_kills" smallint NOT NULL,
	"fire_damage" integer NOT NULL,
	"unique_kills" smallint NOT NULL,
	"dinks" smallint NOT NULL,
	"chicken_kills" smallint NOT NULL,
	CONSTRAINT "match_players_match_id_game_user_id_pk" PRIMARY KEY("match_id","game_user_id")
);
--> statement-breakpoint
CREATE TABLE "match_teams" (
	"match_id" uuid NOT NULL,
	"team_id" uuid NOT NULL,
	CONSTRAINT "match_teams_match_id_team_id_pk" PRIMARY KEY("match_id","team_id")
);
--> statement-breakpoint
CREATE TABLE "matches" (
	"id" uuid PRIMARY KEY NOT NULL,
	"map_name" varchar(100) NOT NULL,
	"workshop_id" bigint,
	"mode" varchar(20) NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"ended_at" timestamp with time zone NOT NULL,
	"ct_score" smallint NOT NULL,
	"t_score" smallint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "unique_match" UNIQUE("started_at","map_name")
);
--> statement-breakpoint
ALTER TABLE "match_players" ADD CONSTRAINT "match_players_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_teams" ADD CONSTRAINT "match_teams_match_id_matches_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."matches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "match_teams" ADD CONSTRAINT "match_teams_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "unique_match_player" ON "match_players" USING btree ("match_id","steam_id") WHERE "match_players"."steam_id" is not null;--> statement-breakpoint
CREATE INDEX "match_players_steam_index" ON "match_players" USING btree ("steam_id");--> statement-breakpoint
CREATE INDEX "match_teams_team_index" ON "match_teams" USING btree ("team_id");