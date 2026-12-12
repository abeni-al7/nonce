# Deploying

## Database (Neon)

1. Create a project (Nonce uses `nonce`, aws-eu-central-1, project `proud-dew-94592716`).
2. As the owner, run `docs/schema.sql`.
3. Create a role `nonce_api` with read_write access to `public` on `neondb`. It can read and write rows but cannot create or drop tables.
4. Use the pooled connection string for that role as `DATABASE_URL`.

Steps 1 to 3 are done for the hosted copy.

## Share server (Render)

A Docker web service from this repository: context `projects/nonce/server`, Dockerfile `projects/nonce/server/Dockerfile`, Frankfurt.

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | the `nonce_api` pooled connection string |
| `ALLOWED_ORIGINS` | `https://nonce-csp.vercel.app` (space or comma separated) |
| `TRUSTED_PROXY_HOPS` | `1` (Render's proxy appends one address to `X-Forwarded-For`) |
| `TTL_DAYS` | optional, default 30 |
| `SHARES_PER_HOUR` | optional, default 20 |
| `READS_PER_MINUTE` | optional, default 120 |
| `MAX_BODY_KB` | optional, default 256 |

Without `DATABASE_URL` the server keeps links in memory, which is how it runs locally and in tests.

Not yet created: the Render workspace is at its free-tier limit of 25 services, so the hosted page runs without links and its Share tab says so. Once a slot is free, create the service above, then rebuild the page with `VITE_NONCE_API` and add the server to `connect-src` in `web/vercel.json`.

## Page (Vercel)

The web package imports the core from the workspace, so build locally and deploy the output:

```sh
cd projects/nonce/web
npm run build                       # add VITE_NONCE_API=https://… once the share server exists
cp vercel.json dist/
cd dist && vercel deploy --prod --yes --name nonce-csp
```

`vercel.json` sets the page's own Content-Security-Policy, which Nonce rates as holding: run `curl -sI https://nonce-csp.vercel.app | grep -i content-security-policy > own.txt && node core/src/cli.ts check own.txt`.
