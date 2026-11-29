# Changelog

Versions follow [Semantic Versioning](https://semver.org). Each one has a
[GitHub release](https://github.com/chrismoussounda/status-pulse/releases).

## 1.1.0 (2026-11-29)

- Self-hosting on one server: `deploy/compose.yaml` with Caddy, Postgres 18 and nightly backups, and a scheduler inside the app that checks due monitors every minute. See docs/self-host.md.
- `GET /api/healthz` for an outside monitor: 200 with the version when the database answers.
- Each version tag publishes an arm64 image on ghcr.io and deploys it to the server over SSH, migrations first, then waits for the new version on `/api/healthz`.
- Dashboard: create and edit monitors in a modal, or a bottom sheet on phones; edit and delete sit in one "⋯" menu; deleting asks in a dialog instead of the browser prompt.
- The dashboard reloads its data every 30 seconds while the tab is open, and shows loading screens between pages.
- A monitor page shows its last 5 checks and incidents, with "View all" pages of 50 per page; open incidents are marked "Ongoing".
- Long monitor URLs no longer widen the dashboard table.
- The deploy works behind an existing reverse proxy: the app joins its Docker network as `status-pulse:3000`, and the bundled Caddy only starts with `COMPOSE_PROFILES=caddy`.

## 1.0.0 (2026-11-29)

First release, live at [status.chrismoussounda.com](https://status.chrismoussounda.com).

- HTTP monitoring with custom method, expected status and interval.
- Incident detection after 3 consecutive failures, with email alerts when an incident opens and resolves.
- Uptime stats for 24h, 7d, 30d and 90d, with 90-day daily bars.
- A public status page per account, with private monitors kept off it.
- REST API for monitors, with an OpenAPI spec.
- SSRF protection: monitors can't target internal or cloud-metadata addresses.
- French and English, light and dark, down to phone width.
