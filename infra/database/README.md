# Database (Neon)

PostgreSQL on Neon.

Add `NEON_API_KEY` to `infra/.env` (Neon console -> Account settings -> API
keys).

```bash
bun run infra database init
bun run infra database plan
bun run infra database apply
bun run infra database output -json connection
```

The state holds the database password.

## Migrations

Run on every deploy, before the new API revision takes traffic:

```bash
bun run db:migrate:prod   # reads POSTGRES_* from the database output, asks to confirm
```
