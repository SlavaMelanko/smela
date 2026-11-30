# infra

OpenTofu. One root per component, each with its own state, so a change to one
component never touches the others.

```text
run.sh        # bun run infra <component> <tofu command>
.env          # tokens, gitignored (copy .env.example)
database/     # Neon Postgres
```

## Usage

```bash
bun run infra database init
bun run infra database plan
bun run infra database apply
bun run infra database output -json connection
```

`.env` holds secrets (for example `NEON_API_KEY`: Neon console -> Account
settings -> API keys). Non-secret values live in each component's
`terraform.tfvars`, which is committed and loaded automatically.

State is local and gitignored for now. It contains the database password. Move
it to a versioned bucket (see #308) before anyone else applies.

## Add a component

1. Create `infra/<name>/` with its own `main.tf`, `variables.tf`, `outputs.tf`.
2. Add its provider token to `.env`.
3. Run `bun run infra <name> init`.

No other file changes. Components don't read each other's state: pass values
through secrets or env vars. To swap a provider, rewrite that component only and
keep its output keys.

## Migrations

Run on every deploy, before the new API revision takes traffic:

```bash
bun run db:migrate && bun run db:migrate:custom   # in apps/api, with POSTGRES_* of the target env
```
