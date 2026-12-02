#!/usr/bin/env bash
# Usage: bash scripts/deploy-api.sh
# Builds the API Docker image, pushes it to the registry managed by infra/api
# and deploys it to Cloud Run with the env vars from apps/api/.env.production.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
env_file="$root/apps/api/.env.production"

[[ -f "$env_file" ]] || { echo "Missing $env_file" >&2; exit 1; }

# The image tag is the commit, so uncommitted changes would make it a lie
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

# Capture first so set -e stops the script when tofu fails
registry="$(bash "$root/infra/run.sh" api output -raw registry)"
image="$registry/api:$(git -C "$root" rev-parse --short HEAD)"

echo "Image: $image"

gcloud auth configure-docker "${registry%%/*}" --quiet

# linux/amd64 is needed on Apple Silicon, otherwise Cloud Run can't start the image
docker build --platform linux/amd64 -f "$root/apps/api/Dockerfile" -t "$image" "$root"
docker push "$image"

# Fails if the registry doesn't have the image
gcloud artifacts docker images describe "$image"

# gcloud reads JSON as YAML
vars_file="$(mktemp)"
trap 'rm -f "$vars_file"' EXIT
jq -Rn '[inputs | select(test("^[A-Z_0-9]+=")) | capture("^(?<k>[A-Z_0-9]+)=(?<v>.*)$") | {(.k): .v}] | add' \
  "$env_file" >"$vars_file"

gcloud run deploy smela-api --region europe-west3 --image "$image" --env-vars-file "$vars_file"
