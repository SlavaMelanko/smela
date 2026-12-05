# API (Cloud Run)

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

## Deploy

Fill `apps/api/.env.production` with every var from `apps/api/.env.example`, one
`KEY=value` per line, without quotes or inline comments. Take `POSTGRES_*` from
`bun run infra database output -json connection` (see
[Database](../database/README.md)) and `EDGE_SECRET` from the
[Edge](../edge/README.md) output. Then deploy:

```bash
bash scripts/deploy-api.sh
```

The script refuses a dirty working tree (the image tag is the commit) and empty
values in the env file. It logs Docker in to the registry, builds with
`--platform linux/amd64` (needed on Apple Silicon, otherwise Cloud Run can't
start the image), pushes, checks that the registry has the image, then runs
`gcloud run deploy`. `jq` turns the env file into JSON, which gcloud reads as
YAML.

The registry deletes images older than 7 days but always keeps the 3 latest, so
a rollback can only reach those.

Run the [migrations](../database/README.md#migrations) before the new revision
takes traffic.
