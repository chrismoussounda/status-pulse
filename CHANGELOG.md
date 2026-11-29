# Changelog

Versions follow [Semantic Versioning](https://semver.org). Each one has a
[GitHub release](https://github.com/chrismoussounda/status-pulse/releases).

## 1.0.0 (2026-11-29)

First release, live at [status.chrismoussounda.com](https://status.chrismoussounda.com).

- HTTP monitoring with custom method, expected status and interval.
- Incident detection after 3 consecutive failures, with email alerts when an incident opens and resolves.
- Uptime stats for 24h, 7d, 30d and 90d, with 90-day daily bars.
- A public status page per account, with private monitors kept off it.
- REST API for monitors, with an OpenAPI spec.
- SSRF protection: monitors can't target internal or cloud-metadata addresses.
- French and English, light and dark, down to phone width.
