# infra

OpenTofu, one root per component, each with its own state.

## Usage

```bash
cp infra/.env.example infra/.env   # add NEON_API_KEY (Neon console -> Account settings -> API keys)
bun run infra database init
bun run infra database plan
bun run infra database apply
bun run infra database output -json connection
```

Non-secret values live in each component's committed `terraform.tfvars`.

State is local and gitignored. It contains the database password. Move it to a
versioned bucket (see #308) before anyone else applies.

## API (Cloud Run)

Needs `gcloud auth application-default login`. Set `project_id` and
`billing_account_id` in `infra/api/terraform.tfvars`.

```bash
bun run infra api init
bun run infra api apply
```

OpenTofu owns the infrastructure. The deploy step owns the image and all env
vars, secrets included, so one source holds the config:
`apps/api/.env.production` (gitignored) now, CI variables and secrets later. The
service starts on a placeholder image and ignores later image and env changes.

Fill `apps/api/.env.production` with every var from `apps/api/.env.example`, one
`KEY=value` per line, without quotes or inline comments. Take `POSTGRES_*` from
`bun run infra database output -json connection`. Then deploy:

```bash
bash scripts/deploy-api.sh
```

The script refuses a dirty working tree (the image tag is the commit) and empty
values in the env file. It logs Docker in to the registry, builds with
`--platform linux/amd64` (needed on Apple Silicon, otherwise Cloud Run can't
start the image), pushes, checks that the registry has the image, then runs
`gcloud run deploy`. `jq` turns the env file into JSON, which gcloud reads as
YAML.

## Edge (Cloudflare Worker)

Serves the API at `api.smela.me`, because Cloud Run domain mappings are not
available in `europe-west3`. The Worker forwards requests to the `run.app` URL
and tells the API the real client IP (`X-Client-IP`), vouching for it with a
shared secret (`EDGE_SECRET`). The browser sees one site, so the refresh cookie
works for the frontends on `smela.me`.

Add `CLOUDFLARE_API_TOKEN` to `infra/.env` (Cloudflare dashboard -> My Profile
-> API Tokens, custom token `smela-infra`). It needs Workers Scripts edit and
Cloudflare Pages edit on the account, and Workers Routes edit and DNS edit on
the `smela.me` zone. `account_id` and `zone_id` (zone Overview page) are in
`infra/edge/terraform.tfvars`.

```bash
bun run infra edge init
bun run infra edge apply
bun run infra edge output -raw edge_secret   # set as EDGE_SECRET in apps/api/.env.production
```

Redeploy the API after setting `EDGE_SECRET`. The state holds the secret, same
as the database state.

## Pages (web and admin)

Hosts the two frontends on Cloudflare Pages: `smela-web` at `app.smela.me` and
`smela-admin` at `admin.smela.me`. OpenTofu owns the projects, domains and DNS
records. The deploy step uploads the builds, so no git integration is needed.

The `CLOUDFLARE_API_TOKEN` from the Edge section covers it (Pages edit and DNS
edit). Names and hostnames are in `infra/pages/terraform.tfvars`.

```bash
bun run infra pages init
bun run infra pages apply
```

Fill `apps/web/.env.production` and `apps/admin/.env.production` with the
`VITE_` vars from each `.env.example`, one `KEY=value` per line. Then deploy:

```bash
bash scripts/deploy-ui.sh web
bash scripts/deploy-ui.sh admin
```

The script refuses a dirty working tree and empty values in the env file. It
builds with Vite's `production` mode, then runs `wrangler pages deploy` with
`--branch main`, the production branch set in `infra/pages/main.tf`. Any other
branch name would publish a preview instead of updating the live site.

## Add a component

Create `infra/<name>/` with `main.tf`, `variables.tf`, `outputs.tf`, add its
provider token to `.env`, then run `bun run infra <name> init`.

## Migrations

Run on every deploy, before the new API revision takes traffic:

```bash
bun run db:migrate:prod   # reads POSTGRES_* from the database output, asks to confirm
```
