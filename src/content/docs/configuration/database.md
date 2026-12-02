---
title: Database
description: PostgreSQL configuration and external database setup for Nyravio.
---

Nyravio uses **PostgreSQL 16** with the **pgvector** extension for data storage and vector search.

## Default configuration

The default `compose.yaml` includes a managed PostgreSQL instance. No external database setup is required for typical deployments.

```yaml
db:
  image: pgvector/pgvector:pg16
  environment:
    POSTGRES_DB: ${POSTGRES_DB:-nyravio}
    POSTGRES_USER: ${POSTGRES_USER:-nyravio}
    POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?Set POSTGRES_PASSWORD in .env}
  volumes:
    - pgdata:/var/lib/postgresql/data
```

Data is stored in the `pgdata` Docker volume and persists across container restarts.

## Configuration variables

| Variable | Default | Description |
|---|---|---|
| `POSTGRES_DB` | `nyravio` | Database name |
| `POSTGRES_USER` | `nyravio` | Database user |
| `POSTGRES_PASSWORD` | *(required)* | Database password |

## External PostgreSQL

To use an external PostgreSQL server:

### Requirements

- PostgreSQL **16** (major version must match)
- **pgvector** extension installed and available
- A dedicated database and user for Nyravio

### Setup steps

1. **Install pgvector** on your PostgreSQL server. Refer to the [pgvector installation guide](https://github.com/pgvector/pgvector#installation).

2. **Create the database and user:**

   ```sql
   CREATE USER nyravio WITH PASSWORD 'your-secure-password';
   CREATE DATABASE nyravio OWNER nyravio;
   ```

3. **Update your `.env`** with the external connection details.

4. **Modify `compose.yaml`** — remove or comment out the `db` service and the `pgdata` volume. Update the nyravio service environment:

   ```yaml
   services:
     nyravio:
       environment:
         SPRING_DATASOURCE_URL: jdbc:postgresql://your-db-host:5432/nyravio
         SPRING_DATASOURCE_USERNAME: nyravio
         SPRING_DATASOURCE_PASSWORD: your-secure-password
   ```

5. **Start Nyravio** — Flyway migrations run automatically on first startup and create all required tables and extensions.

## Migrations

Nyravio uses **Flyway** for database schema management.

- Migrations run automatically on application startup
- Migrations are **forward-only** — there is no automatic rollback
- The application will not start if any migration fails
- Hibernate DDL auto-generation is disabled (`ddl-auto=none`)

If a migration fails:
1. Check application logs for the specific error
2. Restore from backup if needed (see [Recovery](/administration/recovery/))
3. Report the issue with the migration error message

## Connection pool

The default connection pool settings (HikariCP):

| Setting | Default |
|---|---|
| Maximum pool size | 30 |
| Minimum idle | 10 |
| Connection timeout | 30,000 ms |
| Max lifetime | 1,800,000 ms (30 min) |
| Keepalive time | 300,000 ms (5 min) |
| Leak detection threshold | 60,000 ms (60 s) |

These defaults are suitable for most deployments.

## Backup

Database backups are critical. See [Backup](/administration/backup/) for the complete procedure including integrity verification.

## Next steps

- [Backup](/administration/backup/) — database backup procedures
- [Recovery](/administration/recovery/) — restore from backup
- [Environment Variables](/configuration/environment-variables/) — full configuration reference
