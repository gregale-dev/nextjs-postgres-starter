# Next.js 16 + Postgres Starter (Scale to Zero)

[![Deploy on Gregale](https://gregale.dev/deploy-badge.svg)](https://gregale.dev/deploy?repo=https://github.com/gregale-dev/nextjs-postgres-starter)

A Next.js 16 App Router starter configured with `output: 'standalone'`,
pre-traffic PostgreSQL 17 migrations, and `/healthz` separation for
[Gregale](https://gregale.dev/docs/deploy-nextjs):

- **Standalone container ready:** `next.config.mjs` enables `output: 'standalone'`
  paired with a multi-stage `node:24-alpine` [Dockerfile](./Dockerfile).
- **Pre-traffic migrations:** `release.command: node scripts/migrate.mjs` runs
  with `MIGRATION_DATABASE_URL` (`access: migration`) before new versions take traffic.
- **Scale to zero:** [app/healthz/route.js](./app/healthz/route.js) answers
  `{ ok: true }` without hitting Postgres so both the web MicroVM and managed
  database suspend when idle.
- **Zero-config local tests:** falls back to `InMemoryNotesStore` when
  `DATABASE_URL` is unset.

## Run locally

```sh
npm install
npm test
npm run dev
```

To test with local Postgres:

```sh
docker run -d --name nextjs-db -e POSTGRES_PASSWORD=dev -p 5432:5432 postgres:17
export DATABASE_URL=postgresql://postgres:dev@localhost:5432/postgres
npm run migrate
npm run build
npm start
```

## Deploy to Gregale

```sh
gregale deploy --name my-nextjs-app --size small
# Make the site public (optional; new apps default to API-key gated):
gregale app update my-nextjs-app --no-require-authn
```

## Guides

On [gregale.dev](https://gregale.dev):

- [Host Next.js 16 and PostgreSQL outside Vercel without DevOps](https://gregale.dev/articles/host-nextjs-postgres-outside-vercel)
- [Managed Postgres pricing compared: Neon, Supabase, Render, Railway, Fly.io, Heroku, DigitalOcean](https://gregale.dev/articles/managed-postgres-pricing-compared)

## License

MIT — see [LICENSE](./LICENSE).
