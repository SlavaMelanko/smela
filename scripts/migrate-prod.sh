#!/usr/bin/env bash
# Usage: bun run db:migrate:prod
# Applies drizzle and custom migrations to the database managed by infra/database.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"

# Shell variables take precedence over apps/api/.env.* files
eval "$(bash "$root/infra/run.sh" database output -json connection |
  jq -r 'to_entries[] | "export \(.key)=\(.value | tostring | @sh)"')"

echo "Target: $POSTGRES_USER@$POSTGRES_HOST/$POSTGRES_DB"
read -r -p "Apply migrations? [y/N] " answer
[[ "$answer" == "y" ]] || exit 1

cd "$root/apps/api"
bun run db:migrate
bun run db:migrate:custom
