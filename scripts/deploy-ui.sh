#!/usr/bin/env bash
# Usage: bash scripts/deploy-ui.sh <web|admin>
# Builds the app with apps/<app>/.env.production and uploads it to the Cloudflare
# Pages project managed by infra/pages.
set -euo pipefail

app="${1:?Usage: deploy-ui.sh <web|admin>}"
root="$(cd "$(dirname "$0")/.." && pwd)"
app_dir="$root/apps/$app"
env_file="$app_dir/.env.production"

[[ "$app" == "web" || "$app" == "admin" ]] || { echo "Unknown app: $app" >&2; exit 1; }
[[ -f "$env_file" ]] || { echo "Missing $env_file" >&2; exit 1; }

# The build is tied to a commit, so uncommitted changes would make it a lie
if [[ -n "$(git -C "$root" status --porcelain)" ]]; then
  echo "Working tree is dirty. Commit or stash first" >&2
  exit 1
fi

empty_vars="$(grep -E '^[A-Z_0-9]+=$' "$env_file" || true)"
if [[ -n "$empty_vars" ]]; then
  echo "Empty values in $env_file:" >&2
  echo "$empty_vars" >&2
  exit 1
fi

# Wrangler reads CLOUDFLARE_API_TOKEN from the same file as OpenTofu
set -a
# shellcheck disable=SC1091
. "$root/infra/.env"
set +a

CLOUDFLARE_ACCOUNT_ID="$(sed -En 's/^account_id *= *"(.*)"/\1/p' "$root/infra/pages/terraform.tfvars")"
export CLOUDFLARE_ACCOUNT_ID

bun run --filter "@smela/$app" build

# Production is the branch set in infra/pages, so pass it explicitly
bunx wrangler pages deploy "$app_dir/dist" \
  --project-name "smela-$app" \
  --branch main \
  --commit-hash "$(git -C "$root" rev-parse HEAD)" \
  --commit-message "$(git -C "$root" log -1 --format=%s)"
