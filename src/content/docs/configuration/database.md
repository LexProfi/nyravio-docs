---
title: Database
description: Use bundled or external PostgreSQL with pgvector and check connection pools and vector dimensions.
---

PostgreSQL stores relational data and supports vector search with pgvector. Check extension availability, connection capacity and Flyway permissions with the database administrator. Include the separate uploads volume in your [recovery plan](/administration/recovery/).

## Bundled database

Compose builds PostgreSQL 16 with pgvector from `deploy/pgvector`. It mounts the named volume selected by `NYRAVIO_PGDATA_VOLUME` at `/var/lib/postgresql/data`. The default is `pgdata`. See [Updates](/administration/updates/) before moving an existing cluster to Alpine.

## External PostgreSQL

1. Provision PostgreSQL 16 with pgvector available. Create a dedicated database and login. Have the database administrator enable `vector` in that database and grant the application the schema permissions needed for migrations.
2. In `compose.yaml` remove the `db` service, its entry under `nyravio.depends_on` and unused database volumes. Keep the Tika dependency and `uploads`.
3. Replace the three existing datasource values under `nyravio.environment`. For example, with the host and database name adjusted for your network, use the following mapping. Store the login and password in the protected `.env` file.

```yaml
SPRING_DATASOURCE_URL: jdbc:postgresql://db.example.com:5432/nyravio
SPRING_DATASOURCE_USERNAME: ${POSTGRES_USER:?Set POSTGRES_USER}
SPRING_DATASOURCE_PASSWORD: ${POSTGRES_PASSWORD:?Set POSTGRES_PASSWORD}
```

4. Verify connectivity from the application network, start the service and inspect Flyway logs. Migration V34 can fall back to a text column if the extension is unavailable. Confirm the resulting embedding column type before importing documents.
5. Arrange database-native backups alongside the uploads and application secrets. The bundled [backup procedure](/administration/backup/) expects a local `db` container.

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

## Check vector dimensions

For a running bundled PostgreSQL service, inspect the embedding columns without changing the schema.

```bash
docker compose exec -T db sh -c 'psql -X -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1' <<'SQL'
SELECT attrelid::regclass AS table_name, format_type(atttypid, atttypmod) AS column_type
FROM pg_attribute
WHERE attrelid IN (to_regclass('public.document_chunks'), to_regclass('public.chat_messages'))
  AND attname = 'embedding' AND NOT attisdropped;
SQL
```

For `vector(1536)`, the backend must use 1,536 dimensions. If startup reports a mismatch after a configuration change, restore the matching value and review the [embedding settings](/configuration/document-processing/#embeddings). A `text` column has no fixed pgvector dimension. Check the startup logs for the selected index implementation.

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

Compare the pool size with the connection capacity reserved for the application and the number of application instances sharing the database.

## Backup

Database backups are critical. See [Backup](/administration/backup/) for the complete procedure including integrity verification.

## Next steps

- [Backup](/administration/backup/) — database backup procedures
- [Recovery](/administration/recovery/) — restore from backup
- [Environment Variables](/configuration/environment-variables/) — Docker Compose settings
