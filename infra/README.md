# infra

OpenTofu, one root per component, each with its own state.

## Components

1. [Database (Neon)](database/README.md) - PostgreSQL and production migrations
2. [API (Cloud Run)](api/README.md) - the API service and its deploy script
3. [Edge (Cloudflare Worker)](edge/README.md) - serves the API at `api.smela.me`
4. [Pages (Cloudflare Pages)](pages/README.md) - hosts the web and admin
   frontends

## Usage

```bash
cp infra/.env.example infra/.env   # add the tokens each component README lists
bun run infra <component> init
bun run infra <component> plan
bun run infra <component> apply
bun run infra <component> output
```

Non-secret values live in each component's committed `terraform.tfvars`.

State is local and gitignored. It contains secrets, such as the database
password. Move it to a versioned bucket (see #308) before anyone else applies.
