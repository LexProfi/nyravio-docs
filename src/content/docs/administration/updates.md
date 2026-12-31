---
title: Updates
description: How to upgrade Nyravio to a new version safely using Docker Compose with automatic Flyway database migrations.
---

Nyravio uses Flyway for database schema management. Migrations run automatically on application startup when upgrading to a new version.

## Choose the upgrade path

1. Read the [changelog](https://github.com/LexProfi/Nyravio/blob/main/CHANGELOG.md). Rehearse the procedure on a copy first.
2. Block incoming traffic, including public links. Make a [complete backup](/administration/backup/) and retain the matching application image, deployment files and original database image. Stop every application instance after backup.
3. Check the **old** database before replacing images. If it is a Debian-based cluster moving to the bundled Alpine image, follow the migration below before starting the new application. An existing cluster without the `.nyravio-alpine-pg16` marker will be rejected. Never create this marker by hand.
4. Upgrade the frontend and backend together. When Flyway applies V101 and V102, previous public links are invalidated. Owners must review and [publish a new snapshot](/user-guide/sharing/). Review collection permissions after V104 before allowing project use.

## Move a Debian database to Alpine

With the old database still running, run the following in Bash from the original project directory. Keep the dump outside the source tree.

```bash
set -euo pipefail
umask 077
dump=$(mktemp "$HOME/nyravio-before-alpine-XXXXXXXX")
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$dump"
test -s "$dump"
echo "$dump"
docker compose down
```

Update the checkout to the target source while keeping the same Compose project name. Set `NYRAVIO_PGDATA_VOLUME=pgdata_alpine` in `.env`. Confirm the destination volume is unused. Keep the original `pgdata` intact. In the same shell run the following.

```bash
docker compose up -d --build --wait db
docker compose exec -T db sh -c 'pg_restore --no-owner --no-acl --exit-on-error -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < "$dump"
docker compose exec -T db sh -c 'psql -At -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT datcollversion IS NOT DISTINCT FROM pg_database_collation_actual_version(oid) FROM pg_database WHERE datname=current_database()"'
```

Proceed only if restore succeeded and the query returned `t`. Sorting can change with the new collation. If migration fails, keep the application stopped and retain the original database image and volume.

## Start the upgrade

For a source build, update the checkout if needed and run `docker compose up -d --build`. For a registry image, use the matching checkout, rebuild the supporting services and update the verified image reference as described in [Docker Installation](/installation/docker/#prebuilt-docker-images). Preserve the existing secrets.

Check `docker compose logs nyravio` for migration failures and `curl -fsS http://localhost:8080/health/ready` for readiness. Adjust the port if needed. Verify sign-in, uploads, document retrieval and access restrictions before reopening traffic.

## Rollback

Flyway migrations run forward. Never start an older application against a migrated schema. Keep ingress closed, restore the original Compose configuration and image, and use [Recovery](/administration/recovery/) with the matching pre-upgrade backup. Keep legacy sharing routes blocked and clear obsolete publications offline as described in the [operator procedure](https://github.com/LexProfi/Nyravio/blob/main/docs/INSTALL.md#upgrading-public-sharing).
