# Edge (Cloudflare Worker)

Serves the API at `api.smela.me`, because Cloud Run domain mappings are not
available in `europe-west3`. The Worker forwards requests to the `run.app` URL
and tells the API the real client IP (`X-Client-IP`), vouching for it with a
shared secret (`EDGE_SECRET`). The API rejects any request without that secret,
so the `run.app` URL can't be used to skip the edge. The browser sees one site,
so the refresh cookie works for the frontends on `smela.me`.

Add `CLOUDFLARE_API_TOKEN` to `infra/.env` (Cloudflare dashboard -> My Profile
-> API Tokens, custom token `smela-infra`). It needs Workers Scripts edit and
Cloudflare Pages edit on the account, and Workers Routes edit and DNS edit on
the `smela.me` zone. `account_id` and `zone_id` (zone Overview page) are in
`infra/edge/terraform.tfvars`, along with `origin_host` from
`bun run infra api output -raw host`.

```bash
bun run infra edge init
bun run infra edge apply
bun run infra edge output -raw edge_secret   # set as EDGE_SECRET in apps/api/.env.production
```

[Redeploy the API](../api/README.md#deploy) after setting `EDGE_SECRET`. The
state holds the secret, same as the database state.

The Worker and the API each hold a copy of the secret, and the API rejects any
request whose secret doesn't match. Changing it (e.g. replacing
`random_password.edge_secret`) means the API answers 403 until it is redeployed
with the new value, so expect a few minutes of downtime.
