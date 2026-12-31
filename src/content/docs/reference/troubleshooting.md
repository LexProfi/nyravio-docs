---
title: Troubleshooting
description: Common issues and solutions for Nyravio deployments.
---

## Application won't start

### Check service logs

```bash
docker compose logs nyravio
docker compose logs db
```

### Common causes

1. **Missing environment variables** — ensure `.env` exists and contains all required variables. On a fresh installation run `bash setup.sh`. For an existing deployment recover the original secrets from a protected backup.

2. **Database not ready** — the application waits for PostgreSQL to be healthy. Check database logs:
   ```bash
   docker compose logs db
   ```

3. **Port already in use** — change the port:
   ```bash
   NYRAVIO_PORT=9080 docker compose up -d
   ```

4. **Insufficient memory** — the application requires at least 4 GB RAM. Check available memory:
   ```bash
   free -h
   ```

## Existing database volume rejected

If the database reports that a logical migration is required, preserve the original volume. Follow [Move a Debian database to Alpine](/administration/updates/#move-a-debian-database-to-alpine) before starting the upgraded application.

## Migration failures

Flyway migration errors appear in the application logs:

```bash
docker compose logs nyravio | grep -i flyway
```

### Solutions

1. If this is a fresh installation, verify PostgreSQL is running and accessible
2. If upgrading, check that you haven't skipped versions with breaking schema changes
3. If the database is corrupted, restore from backup (see [Recovery](/administration/recovery/))
4. Report persistent migration issues with a redacted error message

:::caution
Flyway migrations are forward-only. Do not manually modify the `flyway_schema_history` table or database schema.
:::

## Connection issues

### Application not responding

```bash
# Check if the container is running
docker compose ps

# Check health endpoint
curl -v http://localhost:8080/health/ready

# Check if the port is listening
ss -tlnp | grep 8080
```

### Database connection failed

```bash
docker compose exec db sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

A ready database can still reject application credentials. Check the configured database name, login and application logs without printing secrets.

### HTTPS requests return 403

For `Origin validation failed`, check the original host, scheme and port and [configure trusted forwarding](/installation/reverse-proxy/#configure-the-application).

### Large uploads fail

Check the proxy and [multipart limits](/configuration/document-processing/#resource-limits) before increasing extraction memory.

### A public link no longer opens

Check expiry, project access, tenant policy and whether the link was replaced. If an upgrade invalidated a publication, the owner must [review and publish again](/user-guide/sharing/).

### Upload succeeds but sending fails

Check the [chat attachment limits](/configuration/document-processing/#chat-attachments). Try a single short text file you uploaded yourself. If a document has no usable text, inspect the extraction service before retrying.

### Semantic search fails

Confirm that ingestion completed and that the [embedding service](/configuration/document-processing/#embeddings) is reachable. For a request to `/v1/v1/embeddings`, remove the trailing `/v1` from the embedding service root. For a dimension mismatch, compare the model output with the [database column types](/configuration/database/#check-vector-dimensions).

### MCP verification fails on a private network

Confirm the **Protocol** and **Endpoint** in the tool server form. Check the [MCP network policy](/administration/security/#mcp-network-policy) separately from the extractor settings. For saved credentials, verify the original keyring is available.

## Model provider issues

### Provider connection failed

1. Verify the API key is valid
2. Check network connectivity to the provider's API endpoint
3. For host-based Ollama, check the [Docker host mapping](/configuration/local-models/#connecting-from-docker) and test from the application container
   ```bash
   docker compose exec nyravio wget -qO- http://host.docker.internal:11434/api/tags
   ```

### Models not appearing

A saved connection can have no registered chat models. Check the base ID, selected connection and visibility in [Model Management](/configuration/model-providers/#register-a-chat-model). For [Ollama](/configuration/local-models/), verify the protocol and installed tag.

## Setup wizard issues

If prompted for a token, follow [First-Time Setup](/getting-started/first-time-setup/). The wizard is unavailable after the first administrator has completed setup. Use [account recovery](/administration/authentication/) if needed.

## Performance issues

### Slow responses

1. Check if sufficient resources are available:
   ```bash
   docker stats
   ```
2. For local models (Ollama), verify GPU acceleration is active
3. Check database performance:
   ```bash
   docker compose exec db psql -U nyravio -c "SELECT count(*) FROM pg_stat_activity;"
   ```

### High memory usage

1. Set JVM memory limits:
   ```bash
   JAVA_TOOL_OPTIONS=-Xmx1g
   ```
2. Limit Tika memory in `compose.yaml` (default: 1 GB)

## Docker issues

### Image build fails

```bash
# Clean build (no cache)
docker compose build --no-cache

# Check Docker disk space
docker system df
```

### Container keeps restarting

```bash
# Check exit code
docker compose ps -a

# Check logs for the crash
docker compose logs --tail=50 nyravio
```

## Backup and recovery issues

### Backup fails

1. Ensure all containers are running
2. Verify disk space for the backup
3. Check Docker permissions

### Restore fails during preflight

The restore procedure performs extensive preflight checks. If a volume or database identity check fails, compare the recorded metadata with the running mounts and both Compose configurations before proceeding. Common issues:

- **Database identity mismatch** — compare the application JDBC target with the bundled database, including the hostname and port. External database restores require a separate procedure.
- **Image ID mismatch** — load the correct image before restoring
- **PostgreSQL version mismatch** — restore into a compatible deployment
- **Database credential mismatch** — the backup was created with different credentials

See [Recovery](/administration/recovery/) for the complete procedure.

## Getting help

- [GitHub Issues](https://github.com/LexProfi/Nyravio/issues) — bug reports and feature requests
- [Security Policy](https://github.com/LexProfi/Nyravio/blob/main/SECURITY.md) — vulnerability reporting
