---
title: Monitoring & Operations
description: Check Spring Boot liveness, readiness and authenticated Prometheus metrics, then verify user workflows after maintenance.
---

## Check the service

From the Compose directory, check the running services and probe the application on its published port. Adjust the address if you changed the binding.

```bash
docker compose ps
curl -sS -i http://localhost:8080/health/live
curl -sS -i http://localhost:8080/health/ready
```

A healthy response returns HTTP `200` with `status` set to `UP`. The application container health check uses liveness. Use readiness to decide when to send traffic. It checks startup state, a database query and registered readiness contributors.

| Observation | Next action |
|---|---|
| No response from either endpoint | Check the app container, host port and logs. Verify that PostgreSQL and Tika passed their Compose health checks. |
| Readiness returns `503` with `startup-incomplete` | Review startup progress and migration logs before retrying. |
| Readiness returns `503` with `database-unreachable` | Check database connectivity, credentials and available connections. |
| Local probes succeed but the public URL fails | Inspect the [reverse proxy](/installation/reverse-proxy/) and TLS configuration. |
| Readiness passes but chat fails | Test the [provider connection](/configuration/model-providers/) and send a short request through the affected model. |

For recent diagnostics, run `docker compose logs --since 10m nyravio db tika`. Review logs privately and redact sensitive values before sharing.

## Collect Prometheus metrics

Spring Boot Actuator exposes Micrometer metrics at `GET /actuator/prometheus`. This endpoint requires authentication. Keep it on a trusted route. Configure the collector to request that path over HTTPS using an approved account and a protected [API key](/administration/security/#api-keys) in the `X-Api-Key` header.

Confirm the collector receives HTTP `200` and metric samples. A sign-in page or a successful health probe does not confirm a scrape. Check for authorization errors after rotating keys. Never put credentials in the URL or commit them to configuration files.

## Set alerts

Track sustained readiness failures, failed scrapes, restarts and memory pressure. Monitor free space for both PostgreSQL and uploads at the storage layer. Establish thresholds from pilot traffic and allow for normal startup time during planned maintenance.

## Verify maintenance

After an [update](/administration/updates/) or [recovery](/administration/recovery/), verify sign-in, a known file, a streamed reply and a fresh metrics scrape. If document search is enabled, retrieve a known passage as an authorized user. Record the result before reopening access.
