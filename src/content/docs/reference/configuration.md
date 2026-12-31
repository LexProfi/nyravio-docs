---
title: Configuration Reference
description: Find deployment settings, service ports, health probes and authentication defaults.
---

## Where to change a setting

| Task | Configuration |
|---|---|
| Change the port, image or generation budget | [Environment Variables](/configuration/environment-variables/) |
| Inspect service images and dependencies | [Docker Installation](/installation/docker/) |
| Configure a proxy | [Reverse Proxy & HTTPS](/installation/reverse-proxy/) |
| Choose PostgreSQL storage or review pool settings | [Database](/configuration/database/) |
| Change extraction or embedding settings | [Document Processing](/configuration/document-processing/) |
| Monitor readiness and scrape metrics | [Monitoring & Operations](/administration/monitoring/) |
| Register a model | [Model Providers](/configuration/model-providers/) |
| Grant access or configure federation | [Permissions](/administration/access/) and [Authentication](/administration/authentication/) |

## Health endpoints

| Endpoint | Purpose | Status codes |
|---|---|---|
| `/health/live` | Liveness probe — process is running | 200 OK |
| `/health/ready` | Readiness probe — ready to serve (includes DB) | 200 OK, 503 Service Unavailable |

## Deployment checks

Test readiness from both the host and the browser-facing URL. Review [Troubleshooting](/reference/troubleshooting/) if only one path works.

## Authentication settings

| Setting | Value |
|---|---|
| Password hashing | Bcrypt (strength 12) |
| Password history | Last 5 (no reuse) |
| Access token TTL | 900 seconds (15 min) |
| Refresh token TTL | 604,800 seconds (7 days) |
| Account lockout threshold | 5 failed attempts |
| Lockout duration | 15–60 minutes |
| MFA pending token TTL | 300 seconds (5 min) |
| Secure cookies | Enabled |
| Password reset rate limit | 3 per hour |
| Trusted device TTL | 30 days |
| SSO state TTL | 600 seconds |

## File paths (inside container)

| Path | Description |
|---|---|
| `/app/data/uploads` | User-uploaded files |
| `/app` | Application root |

## Ports summary

| Port | Service | Exposure |
|---|---|---|
| 8080 | Nyravio application | Host (configurable) |
| 5432 | PostgreSQL | Internal only |
| 9998 | Apache Tika | Internal only |
