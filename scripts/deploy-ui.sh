#!/usr/bin/env bash
# Usage: bash scripts/deploy-ui.sh <web|admin> [--dry-run]
# Builds the app with apps/<app>/.env.production, uploads it to the Cloudflare
# Pages project managed by infra/pages, then prunes old deployments.
# --dry-run skips the build and upload and only lists what would be pruned.
set -euo pipefail

app="${1:?Usage: deploy-ui.sh <web|admin> [--dry-run]}"
dry_run=false
if [[ "${2:-}" == "--dry-run" ]]; then
  dry_run=true
elif [[ -n "${2:-}" ]]; then
  echo "Unknown option: $2" >&2
  exit 1
fi

# Pruning keeps the live and previous production deployments, and drops the rest older than this
retention_days=7
root="$(cd "$(dirname "$0")/.." && pwd)"
app_dir="$root/apps/$app"
env_file="$app_dir/.env.production"

[[ "$app" == "web" || "$app" == "admin" ]] || { echo "Unknown app: $app" >&2; exit 1; }
if [[ "$dry_run" == false ]]; then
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
fi

# Wrangler reads CLOUDFLARE_API_TOKEN from the same file as OpenTofu
set -a
# shellcheck disable=SC1091
. "$root/infra/.env"
set +a

CLOUDFLARE_ACCOUNT_ID="$(sed -En 's/^account_id *= *"(.*)"/\1/p' "$root/infra/pages/terraform.tfvars")"
export CLOUDFLARE_ACCOUNT_ID

if [[ "$dry_run" == false ]]; then
  # Locales are gitignored copies of packages/i18n, synced only on install
  bun run --filter @smela/i18n sync
  bun run --filter "@smela/$app" build

  # Production is the branch set in infra/pages, so pass it explicitly
  bunx wrangler pages deploy "$app_dir/dist" \
    --project-name "smela-$app" \
    --branch main \
    --commit-hash "$(git -C "$root" rev-parse HEAD)" \
    --commit-message "$(git -C "$root" log -1 --format=%s)"
fi

# Wrangler lists no creation time, so use the REST API
api="https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects/smela-$app"
# --fail-with-body prints the error, so a failed call does not exit silently
call() { curl -sS --fail-with-body -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" "$@"; }

live_id="$(call "$api" | jq -r '.result.canonical_deployment.id')"
cutoff="$(( $(date +%s) - retention_days * 86400 ))"

# Newest first. The previous production deployment is the one right after the live one.
# Cloudflare caps per_page at 25. Pruning runs on every deploy, so one page is enough
stale_ids="$(call "$api/deployments?per_page=25" | jq -r --arg live "$live_id" --argjson cutoff "$cutoff" '
  .result as $all
  | ([$all[] | select(.environment == "production")] | map(.id)) as $prod
  | ($prod | index($live) // -1) as $i
  | (if $i >= 0 then $prod[$i + 1] else null end) as $previous
  | $all[]
  | select(.id != $live and .id != $previous)
  | select((.created_on | sub("\\.[0-9]+Z$"; "Z") | fromdateiso8601) < $cutoff)
  | .id')"

if [[ -z "$stale_ids" ]]; then
  echo "No deployments older than $retention_days days to prune"
  exit 0
fi

for id in $stale_ids; do
  if [[ "$dry_run" == true ]]; then
    echo "Would delete deployment $id"
  else
    call -X DELETE "$api/deployments/$id" > /dev/null
    echo "Deleted deployment $id"
  fi
done
