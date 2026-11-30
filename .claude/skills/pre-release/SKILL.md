---
name: pre-release
description:
  Run the pre-release dependency and security checks once and report the full
  picture. Triggers - pre-release, before release, release checks, bun outdated,
  syncpack, bun audit, knip, gitleaks.
disable-model-invocation: true
---

# Pre-release checks

Read-only. Fix nothing. Report what a release needs.

## Run

Run all five from the repo root, in this order. Do not stop when one fails:
every step runs so the report shows the full picture.

1. `bun outdated`
2. `bunx syncpack lint`
3. `bun audit`
4. `bunx knip`
5. `docker run --rm -v "$PWD:/repo" zricethezav/gitleaks:latest detect --source /repo --redact`

Gitleaks runs in Docker, so nothing needs installing. If Docker is not
running, mark step 5 "skipped" and say why. Do not treat it as a failure.

Keep command output out of the chat. `bun audit` is long: read only the package
lines, the `high` and `critical` advisory lines, and the totals.

## Report

One line per tool with a short result:

```
outdated   4 in-range, 1 major (typescript 7)
syncpack   ok
audit      45 vulnerabilities (6 high, 37 moderate, 2 low)
knip       2 unused files, 1 unused dependency, 30 unused exports
gitleaks   0 leaks
```

Then a **Fix before release** list. High priority only, each item with the
package or file and the reason.

High priority:

- `bun audit` findings rated high or critical
- any `gitleaks` finding
- any `syncpack` issue
- `knip` unused files or unused dependencies
- an outdated package, only if it is also in the high or critical audit list

Not on the list, summarized in the report line only:

- medium and low `bun audit` findings
- outdated packages that are not in the audit list
- `knip` unused exports and types

Nothing high priority: say "Nothing to fix before release".

## Out of scope

`bun run check`, e2e, the emails dev server and Storybook stay on the release
checklist.
