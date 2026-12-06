# Pages (web and admin)

Hosts the two frontends on Cloudflare Pages: `smela-web` at `app.smela.me` and
`smela-admin` at `admin.smela.me`. OpenTofu owns the projects, domains and DNS
records. The deploy step uploads the builds, so no git integration is needed.

The `CLOUDFLARE_API_TOKEN` from [Edge](../edge/README.md) covers it (Pages edit
and DNS edit). Names and hostnames are in `infra/pages/terraform.tfvars`.

```bash
bun run infra pages init
bun run infra pages apply
```

## Deploy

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
