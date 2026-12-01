#!/usr/bin/env bash
# Usage: bun run infra <component> <tofu command...>
set -euo pipefail

root="$(cd "$(dirname "$0")" && pwd)"
component="${1:?Usage: infra <component> <tofu command...>}"
shift

if [[ ! -d "$root/$component" ]]; then
  echo "Unknown component: $component" >&2
  exit 1
fi

if [[ -f "$root/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  . "$root/.env"
  set +a
fi

exec tofu -chdir="$root/$component" "$@"
