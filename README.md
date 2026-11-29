# StatusPulse

[![CI](https://github.com/chrismoussounda/status-pulse/actions/workflows/ci.yml/badge.svg)](https://github.com/chrismoussounda/status-pulse/actions/workflows/ci.yml)

Uptime monitoring with public status pages. Add the URLs you care about;
StatusPulse checks them as often as every minute, opens an incident and emails you
when one goes down, and publishes a shareable status page in French or
English.

**Live demo:** [status.chrismoussounda.com/en/status/demo](https://status.chrismoussounda.com/en/status/demo)

| Monitor detail                                         | Public status page                                      | Mobile                                                                                 |
| ------------------------------------------------------ | ------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| ![Monitor detail](docs/screenshots/monitor-detail.png) | ![Public status page](docs/screenshots/status-page.png) | <img src="docs/screenshots/mobile-dashboard.png" width="200" alt="Mobile dashboard" /> |

## Features

- **HTTP monitoring** with custom method, expected status and interval
- **Incident detection** after 3 consecutive failures, so one blip doesn't page you
- **Email alerts** when an incident opens and when it resolves (Resend)
- **Uptime stats** for 24h / 7d / 30d / 90d, with 90-day daily uptime bars
- **Public status page** per account, with private monitors kept off it
- **REST API** for monitors ([OpenAPI spec](docs/openapi.yaml))
- **SSRF protection**: monitors can't target internal or cloud-metadata addresses
- French / English, light / dark, responsive down to phone width

## Stack

Next.js 16 (App Router) · TypeScript · Postgres + Prisma · NextAuth v5 ·
Tailwind v4 + shadcn/ui · next-intl · Resend · Vitest · GitHub Actions ·
Docker Compose + Caddy

```mermaid
flowchart LR
    Browser["Dashboard · Status page"] --> Caddy["Caddy (HTTPS)"] --> App["Next.js app"]
    App -->|"scheduler, every minute"| Targets["Monitored URLs"]
    App --> DB[("Postgres 18")]
    App -.->|incident opened / resolved| Resend["Email"]
    DB -.->|nightly pg_dump| Backups["Backups"]
```

It runs on one small server: the app checks due monitors itself every minute, next to its
own Postgres. The reasoning behind this and other trade-offs is in
[docs/decisions.md](docs/decisions.md).

## Run it locally

Requires Node 22+, [pnpm](https://pnpm.io) and Docker.

```bash
cp .env.example .env    # defaults match docker-compose.yml
docker compose up -d    # local Postgres
pnpm install
pnpm run db:migrate
pnpm run db:seed        # optional demo data
pnpm run dev
```

Open http://localhost:3000. The demo account is `demo@statuspulse.dev` /
`demo-password-123`, and its public page is `/en/status/demo`.

Checks don't run on their own in dev unless you start it with `RUN_SCHEDULER=true pnpm run dev`.
To trigger one run by hand:

```bash
curl -X POST http://localhost:3000/api/cron/run-checks -H "Authorization: Bearer $CRON_SECRET"
```

## Tests

```bash
pnpm run test        # unit + integration tests (needs the Docker Postgres)
pnpm run lint
pnpm run typecheck
```

CI runs format check, lint, typecheck, tests and a production build against a
fresh Postgres on every pull request.

## Deploy

`deploy/compose.yaml` runs the app with its own scheduler, Postgres 18 and nightly backups,
behind an existing reverse proxy or the bundled Caddy. Each version tag builds an arm64 image
and deploys it over SSH. See [docs/self-host.md](docs/self-host.md).

## License

[MIT](LICENSE)
