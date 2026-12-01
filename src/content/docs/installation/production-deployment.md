---
title: Production Deployment
description: Deploy Nyravio in a production environment with HTTPS, security hardening, and operational readiness.
---

This guide covers deploying Nyravio for production use, beyond the basic Docker installation.

## Deployment checklist

Before going live:

- [ ] Run `setup.sh` to generate unique secrets
- [ ] Verify all required environment variables are set
- [ ] Configure HTTPS via reverse proxy (see [Reverse Proxy & HTTPS](/installation/reverse-proxy/))
- [ ] Restrict application port to localhost or internal network
- [ ] Set up automated backups (see [Backup](/administration/backup/))
- [ ] Review default security settings (see [Security](/administration/security/))
- [ ] Test the full setup including model provider connectivity

## Environment configuration

### Required secrets

All secrets must be unique per deployment. Never reuse secrets across environments.

| Variable | Purpose | Generator |
|---|---|---|
| `NYRAVIO_SIGNING_SECRET` | JWT token signing (≥ 32 bytes) | `openssl rand -base64 48` |
| `NYRAVIO_ADMIN_ENCRYPTION_KEY` | Credential encryption (≥ 32 chars) | `openssl rand -base64 32` |
| `POSTGRES_PASSWORD` | Database authentication | `openssl rand -base64 24` |

:::danger
If you lose `NYRAVIO_ADMIN_ENCRYPTION_KEY`, encrypted credentials stored in the database (LLM provider keys, tool server credentials, MCP connection secrets) **cannot be decrypted** — even if the database is restored correctly. Always include `.env` in your backup procedures.
:::

### Port binding

By default, Nyravio binds to `0.0.0.0:8080`. For production behind a reverse proxy:

```bash
# Restrict to localhost only
NYRAVIO_PORT=127.0.0.1:8080
```

Or modify `compose.yaml` to bind to a specific interface.

## Docker Compose hardening

The default `compose.yaml` is designed for quick start. For production, consider:

### Resource limits

```yaml
services:
  nyravio:
    deploy:
      resources:
        limits:
          memory: 2g
          cpus: "2"
```

### Logging

```yaml
services:
  nyravio:
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
```

### Restart policy

The default `restart: unless-stopped` is appropriate for most deployments. It ensures services restart after host reboots and crashes, but respects manual `docker compose stop` commands.

## Health endpoints

Nyravio exposes two health endpoints:

| Endpoint | Purpose |
|---|---|
| `/health/live` | Liveness probe — application process is running |
| `/health/ready` | Readiness probe — application is ready to serve requests (includes database connectivity) |

Use these in your monitoring and orchestration configuration.

```bash
# Quick health check
curl -sf http://localhost:8080/health/ready && echo "OK" || echo "NOT READY"
```

## Database

### External PostgreSQL

To use an external PostgreSQL instance instead of the bundled container:

1. Install the **pgvector** extension on your PostgreSQL 16 server
2. Create the database and user
3. Update `.env` with connection details
4. Remove or comment out the `db` service in `compose.yaml`
5. Update `SPRING_DATASOURCE_URL` in the nyravio service environment

Flyway migrations run automatically on first startup.

### Persistence

Database data is stored in the `pgdata` Docker volume. User uploads are stored in the `uploads` volume. Both must be included in your backup strategy.

## Operational readiness

### Backups

Set up automated backups before accepting user data. See [Backup](/administration/backup/) for the complete procedure including:

- Database dump
- Uploads archive
- Environment file (encryption keys)
- Metadata with checksums

### Monitoring

Monitor the `/health/ready` endpoint. Configure alerts for:

- Application readiness failures
- Container restart events
- Disk space on database and uploads volumes
- Memory and CPU usage

### Updates

See [Updates](/administration/updates/) for the upgrade procedure. Key points:

- **Always back up before upgrading**
- Flyway migrations are forward-only — there is no automatic rollback
- Read the changelog for breaking changes before upgrading

## Next steps

- [Reverse Proxy & HTTPS](/installation/reverse-proxy/) — TLS termination and secure access
- [Security](/administration/security/) — authentication and access controls
- [Backup](/administration/backup/) — data protection
