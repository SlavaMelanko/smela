---
name: pre-release
description:
  Run the pre-release dependency and security checks once and report the full
  picture. Triggers - pre-release, before release, release checks, bun outdated,
  syncpack, bun audit, knip, gitleaks.
disable-model-invocation: true
---

# Pre-release checks

Read-only. Fix nothing. Report what a release needs. The only write is the
draft release, and only after the user says yes (see "Draft the release").

## Run

Run all steps from the repo root, in this order. Do not stop when one fails:
every step runs so the report shows the full picture.

1. `bun outdated`
2. `bunx syncpack lint`
3. `bun audit`
4. `bunx knip`
5. `docker run --rm -v "$PWD:/repo" zricethezav/gitleaks:latest detect --source /repo --redact`
6. `tofu fmt -check -recursive infra`
7. `tofu -chdir=infra/<root> validate` for each root in `infra/`
8. `docker run --rm -v "$PWD/infra:/infra:ro" aquasec/trivy:latest config --quiet --skip-files '**/terraform.tfstate*' /infra`
9. Provider versions: compare each `version` in `infra/*/.terraform.lock.hcl`
   with the latest stable release from
   `https://registry.opentofu.org/v1/providers/<namespace>/<type>/versions`

Gitleaks and Trivy run in Docker, so nothing needs installing. If Docker is not
running, mark steps 5 and 8 "skipped" and say why. Do not treat it as a
failure.

`tofu validate` needs an initialized root. If a root has no `.terraform`
folder, mark it "skipped (not initialized)". Do not run `tofu init`: it writes
to the repo.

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
tofu fmt   ok
validate   4/4 roots valid
trivy      0 misconfigurations
providers  1 outdated (cloudflare 5.29.0 -> 5.30.0)
```

Then a **Fix before release** list. High priority only, each item with the
package or file and the reason.

High priority:

- `bun audit` findings rated high or critical
- any `gitleaks` finding
- any `syncpack` issue
- `knip` unused files or unused dependencies
- an outdated package, only if it is also in the high or critical audit list
- any `tofu fmt` or `tofu validate` failure
- `trivy` findings rated high or critical

Not on the list, summarized in the report line only:

- medium and low `bun audit` and `trivy` findings
- outdated packages that are not in the audit list
- outdated providers
- `knip` unused exports and types

Nothing high priority: say "Nothing to fix before release".

## Draft the release

After the report, ask: "Draft the release?". Do nothing until the user says yes.

On yes, create one draft with `gh release create --draft`:

- Tag and title: `web/YYYY.MM.DD`, using today's date.
- If a release with that tag already exists, do not touch it. Say so and stop:
  the user adds screenshots to drafts in the browser.
- Find the previous release with `gh release list`. Read its body as the format
  reference.

Body, in this order:

1. One-line intro placeholder.
2. `## 📝 What's Changed`: a numbered list of the PRs merged into `dev` since the
   previous release (`gh pr list --state merged --base dev`), grouped by theme
   as in the previous release, each line ending `by @SlavaMelanko in #1, #2`.
   Skip themes with no PRs.
3. `Full changelog:` compare link from the previous tag to the new tag.
4. `## 📋 Checklist`, all unticked: `/pre-release`, `bun run check`,
   `bun run e2e`, `cd packages/emails && bun run dev`,
   `cd packages/ui && bun run stories`.
5. `## ✅ Quality Gate`: the previous release's headings and placeholders for
   the SonarCloud screenshots and the apps and packages details table.
6. `### ** Code Coverage` table with `api` and `ui` rows and a placeholder.
7. `## 📦 Bundle Size` table (Bundle Size, Initial JS) with a placeholder and
   the RelativeCI dashboard link.

Leave screenshots, Sonar numbers, coverage and bundle values as
`_Add ... before publishing._` placeholders. Do not invent numbers.

End by printing the draft URL. When editing the draft later, fetch the live
body first and patch it.

## Out of scope

`bun run check`, e2e, the emails dev server and Storybook stay on the release
checklist.
