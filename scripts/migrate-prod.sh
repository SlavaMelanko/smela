#!/usr/bin/env bash
# Usage: bun run db:migrate:prod
# Applies drizzle and custom migrations to the database managed by infra/database.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"

# Capture first so set -e stops the script when tofu fails
connection="$(bash "$root/infra/run.sh" database output -json connection)"

# Capture before eval: eval of an empty string succeeds and would hide a jq failure
exports="$(jq -r 'to_entries[] | "export \(.key)=\(.value | tostring | @sh)"' <<<"$connection")"

# Shell variables take precedence over apps/api/.env.* files
eval "$exports"

echo "Target: $POSTGRES_USER@$POSTGRES_HOST/$POSTGRES_DB"
read -r -p "Apply migrations? [y/N] " answer
case "$answer" in
  y | Y | yes) ;;
  *)
    echo "Aborted"
    exit 1
    ;;
esac

cd "$root/apps/api"
bun run db:migrate
bun run db:migrate:custom
