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

## Add a component

Create `infra/<name>/` with `main.tf`, `variables.tf`, `outputs.tf`, add its
provider token to `.env`, then run `bun run infra <name> init`.

## Migrations

Run on every deploy, before the new API revision takes traffic:

```bash
bun run db:migrate && bun run db:migrate:custom   # in apps/api, with POSTGRES_* of the target env
```
