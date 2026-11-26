# Agent instructions

This project runs on Gregale (https://gregale.dev) with Next.js 16 (standalone
output) and managed PostgreSQL 17.

## Overview
- App routes: `app/` (`app/healthz/route.js`, `app/api/notes/route.js`)
- Release migration: `scripts/migrate.mjs` (`MIGRATION_DATABASE_URL`)
- Deploy & DB config: `gregale.yaml`, `Dockerfile`, `next.config.mjs`
- Tests & build: `npm test` and `npm run build`

## Deploy workflow
1. Put `--non-interactive --json` before `gregale` commands.
2. Deploy with `gregale --non-interactive --json deploy --name <app>`.
3. If the site should be publicly accessible without an API key, run:
   `gregale --non-interactive --json app update <app> --no-require-authn`
4. Keep `/healthz` free of database calls so idle Postgres can suspend.

More: https://gregale.dev/docs/deploy-nextjs and https://gregale.dev/docs/agents
