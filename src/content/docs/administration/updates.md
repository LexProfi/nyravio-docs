---
title: Updates
description: How to upgrade Nyravio to a new version safely using Docker Compose with automatic Flyway database migrations.
---

Nyravio uses Flyway for database schema management. Migrations run automatically on application startup when upgrading to a new version.

## Pre-upgrade checklist

1. **Back up the database** before upgrading — see [Backup](/administration/backup/)
2. **Read the changelog** for breaking changes: [CHANGELOG.md](https://github.com/LexProfi/Nyravio/blob/main/CHANGELOG.md)
3. **Test in staging** if upgrading across multiple minor versions

:::caution
Flyway migrations are forward-only. There is no automatic rollback mechanism. A pre-upgrade database backup is the only reliable rollback path for schema changes.
:::

## Upgrade from source

```bash
cd nyravio
git pull
docker compose up -d --build
```

The build process compiles the application and applies any pending database migrations on startup.

## Upgrade prebuilt images

```bash
# Stop the current instance (preserves data volumes)
docker compose stop

# Start with the new version
NYRAVIO_IMAGE=ghcr.io/lexprofi/nyravio:NEW_VERSION docker compose up -d --no-build
```

## Verification

After upgrading, verify the deployment:

```bash
# Liveness probe
curl http://localhost:8080/health/live

# Readiness probe (includes database connectivity)
curl http://localhost:8080/health/ready
```

Check application logs for any migration errors:

```bash
docker compose logs nyravio | grep -i flyway
```

## Rollback

Rollback requires a **pre-upgrade database backup**. There is no automatic rollback mechanism.

To roll back:

1. Stop the application
2. Follow the [Recovery](/administration/recovery/) procedure using the pre-upgrade backup
3. Set `NYRAVIO_IMAGE` to the previous version

```bash
# For prebuilt images
export NYRAVIO_IMAGE=ghcr.io/lexprofi/nyravio:PREVIOUS_VERSION

# For source-built images (if saved with docker save)
docker load -i /path/to/nyravio-image-backup.tar
```

Then follow the full restore procedure in [Recovery](/administration/recovery/).

### Important limitations

- Running a **newer** application version against a restored older database may apply forward-only migrations that cannot be reversed
- Running an **older** version against a newer schema will fail on startup (Flyway detects the version mismatch)
- The backup metadata records the original image identity — the restore procedure verifies it before any destructive operation

## Next steps

- [Backup](/administration/backup/) — create a pre-upgrade backup
- [Recovery](/administration/recovery/) — restore from backup
- [Troubleshooting](/reference/troubleshooting/) — common upgrade issues
