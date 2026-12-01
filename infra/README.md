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
`infra/api/.env.production` (gitignored) now, CI variables and secrets later.
The service starts on a placeholder image and ignores later image and env
changes.

Fill `infra/api/.env.production` with every var from `apps/api/.env.example`,
one `KEY=value` per line, without quotes or inline comments. Take `POSTGRES_*`
from `bun run infra database output -json connection`. Then deploy. `jq` turns
the file into JSON, which gcloud reads as YAML:

```bash
gcloud auth configure-docker europe-west3-docker.pkg.dev

IMAGE="$(bun run infra api output -raw registry)/api:$(git rev-parse --short HEAD)"
docker build --platform linux/amd64 -f apps/api/Dockerfile -t "$IMAGE" .
docker push "$IMAGE"

ENV_FILE="$(mktemp)"
jq -Rn '[inputs | select(test("^[A-Z_0-9]+=")) | capture("^(?<k>[A-Z_0-9]+)=(?<v>.*)$") | {(.k): .v}] | add' \
  infra/api/.env.production > "$ENV_FILE"
gcloud run deploy smela-api --region europe-west3 --image "$IMAGE" --env-vars-file "$ENV_FILE"
rm "$ENV_FILE"
```

`--platform linux/amd64` is needed on Apple Silicon, otherwise Cloud Run can't
start the image.

## Add a component

Create `infra/<name>/` with `main.tf`, `variables.tf`, `outputs.tf`, add its
provider token to `.env`, then run `bun run infra <name> init`.

## Migrations

Run on every deploy, before the new API revision takes traffic:

```bash
bun run db:migrate:prod   # reads POSTGRES_* from the database output, asks to confirm
```
