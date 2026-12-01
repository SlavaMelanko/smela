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

Needs `gcloud auth application-default login` and the `database` root applied
first, because it reads that state. Set `project_id`, `billing_account_id` and
`GOOGLE_CLIENT_ID` in `infra/api/terraform.tfvars`.

First deploy, in this order, because Cloud Run can't start without secret
values:

```bash
bun run infra api init
bun run infra api apply -target=google_project_service.apis -target=google_secret_manager_secret.app
printf '%s' "$VALUE" | gcloud secrets versions add JWT_SECRET --data-file=-   # also CAPTCHA_SECRET_KEY, EMAIL_RESEND_API_KEY, GOOGLE_CLIENT_SECRET
bun run infra api apply
```

OpenTofu owns the infrastructure, CI owns the image. The service starts on a
placeholder image and ignores later image changes.

## Add a component

Create `infra/<name>/` with `main.tf`, `variables.tf`, `outputs.tf`, add its
provider token to `.env`, then run `bun run infra <name> init`.

## Migrations

Run on every deploy, before the new API revision takes traffic:

```bash
bun run db:migrate:prod   # reads POSTGRES_* from the database output, asks to confirm
```
