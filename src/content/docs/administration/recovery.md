---
title: Recovery
description: Verify backup integrity, restore the bundled services and check recovered data.
---

This procedure restores Nyravio from a backup created with the [Backup](/administration/backup/) procedure. It includes comprehensive preflight verification before making any destructive changes.

## Prerequisites

- The complete backup directory with all four files (`backup.sql`, `backup-metadata.json`, `env.backup`, `uploads.tar`)
- Original secrets and matching deployment files as described in [Backup](/administration/backup/)
- The exact Docker image recorded in backup metadata (available locally)
- Required tools: `docker`, `jq`, `curl`, `sha256sum`

## Compatibility requirements

The restore procedure supports restoring into a compatible Nyravio deployment:

- Same Compose project, with the original named volumes still present
- Same PostgreSQL major version
- Same database credentials
- Matching resolved volume identities

Cross-version PostgreSQL restores, restores with changed database passwords, mismatched volume configurations, or restores into unrelated deployments are **not supported**.

## Isolate the deployment

Block user and public access at ingress and stop other application instances. Keep the target database running and the original application container present for mount checks. Use an isolated host or network with no public port access. Unset shell overrides for Compose and application settings. Only set `NYRAVIO_IMAGE` when selecting a locally restored tag with the exact recorded image ID. Use Bash from the original project directory.

A backup can contain links or grants withdrawn later. Before running the script, append `-Dnyravio.chat.share-enabled=false` to the `JAVA_TOOL_OPTIONS` mapping in the `nyravio` service environment in `compose.yaml`. Preserve the existing options. The default mapping becomes the following.

```yaml
JAVA_TOOL_OPTIONS: "${JAVA_TOOL_OPTIONS:-} -Dnyravio.chat.share-enabled=false"
```

On startup the current application ends existing publications for active tenants when this switch is off. Keep access blocked while reconciling permissions. Older binaries may lack this behavior. Follow the [operator recovery guidance](https://github.com/LexProfi/Nyravio/blob/main/docs/INSTALL.md#upgrading-public-sharing) before reopening access.

Older backups without volume names fail this procedure. Verify their original mounts independently in isolation. Never guess volume names or bypass a failed check.

## Atomicity boundaries

| Component | Atomicity |
|---|---|
| **Database restore** | Atomic — `--single-transaction` rolls back the entire operation on any failure |
| **Uploads restore** | Not atomic — if extraction fails, re-run from the uploads step before starting the application |

:::danger
Do not start the application after a partial restore. If the script fails during uploads restoration, clear and re-extract before proceeding.
:::

## Restore procedure

The procedure has two phases: **preflight verification** (read-only, no changes) and **destructive operations** (only after all preflight passes).

### Full restore script

```bash
set -euo pipefail

# ── Point BACKUP_DIR at your backup ──
BACKUP_DIR="/path/to/nyravio-backup-XXXXXXXXXX"

# ── Preflight: all verification completes before any changes ──

# Required tools
for cmd in docker jq curl sha256sum; do
  command -v "$cmd" > /dev/null 2>&1 || { echo "Error: $cmd not found"; exit 1; }
done

# Pin the supported Compose file
COMPOSE_YAML="$(pwd)/compose.yaml"
[ -f "$COMPOSE_YAML" ] || {
  echo "Error: compose.yaml not found in $(pwd)"; exit 1
}

# Avoid shell values shadowing the deployment files.
for key in $(compgen -e); do
  case "$key" in
    NYRAVIO_IMAGE|NYRAVIO_BACKUP_DIR) ;;
    NYRAVIO_*|POSTGRES_*|SPRING_DATASOURCE_*|JAVA_TOOL_OPTIONS|COMPOSE_FILE|COMPOSE_ENV_FILES|COMPOSE_PROJECT_NAME|COMPOSE_DISABLE_ENV_FILE)
      echo "Unset $key before continuing"; exit 1 ;;
  esac
done

# Verify backup artifacts exist
for f in backup.sql backup-metadata.json env.backup uploads.tar; do
  [ -f "$BACKUP_DIR/$f" ] || { echo "Error: missing: $BACKUP_DIR/$f"; exit 1; }
done

# Secure temporary files (cleaned up on exit)
CFG_CURRENT=$(mktemp) CFG_RESTORE=$(mktemp) CRED_TMP=$(mktemp)
chmod 600 "$CFG_CURRENT" "$CFG_RESTORE" "$CRED_TMP"
trap 'rm -f "$CFG_CURRENT" "$CFG_RESTORE" "$CRED_TMP"' EXIT

# Verify checksums
EXPECTED=$(jq -re '.dump_sha256' "$BACKUP_DIR/backup-metadata.json")
ACTUAL=$(sha256sum "$BACKUP_DIR/backup.sql" | awk '{print $1}')
[ "$ACTUAL" = "$EXPECTED" ] || {
  echo "Error: backup.sql checksum mismatch"; exit 1
}

EXPECTED=$(jq -re '.uploads_sha256' "$BACKUP_DIR/backup-metadata.json")
ACTUAL=$(sha256sum "$BACKUP_DIR/uploads.tar" | awk '{print $1}')
[ "$ACTUAL" = "$EXPECTED" ] || {
  echo "Error: uploads.tar checksum mismatch"; exit 1
}

EXPECTED=$(jq -re '.env_sha256' "$BACKUP_DIR/backup-metadata.json")
ACTUAL=$(sha256sum "$BACKUP_DIR/env.backup" | awk '{print $1}')
[ "$ACTUAL" = "$EXPECTED" ] || {
  echo "Error: env.backup checksum mismatch"; exit 1
}

# Verify application image identity
STORED_IMAGE_ID=$(jq -re '.image_id' "$BACKUP_DIR/backup-metadata.json")
STORED_IMAGE=$(jq -re '.nyravio_image' "$BACKUP_DIR/backup-metadata.json")
RESTORE_IMAGE="${NYRAVIO_IMAGE:-$STORED_IMAGE}"
ACTUAL_IMAGE_ID=$(docker image inspect --format='{{.Id}}' "$RESTORE_IMAGE" 2>/dev/null) || {
  echo "Error: image not found locally: $RESTORE_IMAGE"; exit 1
}
[ "$ACTUAL_IMAGE_ID" = "$STORED_IMAGE_ID" ] || {
  echo "Error: image ID mismatch for $RESTORE_IMAGE"
  echo "  Expected: $STORED_IMAGE_ID"
  echo "  Actual:   $ACTUAL_IMAGE_ID"; exit 1
}
export NYRAVIO_IMAGE="$RESTORE_IMAGE"

# Verify Compose configuration compatibility
docker compose --file "$COMPOSE_YAML" config --format json > "$CFG_CURRENT" 2>/dev/null
docker compose --file "$COMPOSE_YAML" --env-file "$BACKUP_DIR/env.backup" \
    config --format json > "$CFG_RESTORE" 2>/dev/null

jq -e '.services.nyravio.environment.JAVA_TOOL_OPTIONS |
  split(" ") | index("-Dnyravio.chat.share-enabled=false") != null' "$CFG_RESTORE" >/dev/null || {
  echo "Error: disable public sharing for restore"; exit 1
}

COMPOSE_PROJECT=$(jq -re '.name' "$CFG_CURRENT")
DC=(docker compose --file "$COMPOSE_YAML" --project-name "$COMPOSE_PROJECT" \
    --project-directory "$(pwd)")

# Verify project identity, database settings, volume identities
RESTORE_PROJECT=$(jq -re '.name' "$CFG_RESTORE")
[ "$COMPOSE_PROJECT" = "$RESTORE_PROJECT" ] || {
  echo "Error: Compose project mismatch"; exit 1
}

# Verify database user and name match
CURRENT_DB_USER=$(jq -re '.services.db.environment.POSTGRES_USER' "$CFG_CURRENT")
RESTORE_DB_USER=$(jq -re '.services.db.environment.POSTGRES_USER' "$CFG_RESTORE")
[ "$CURRENT_DB_USER" = "$RESTORE_DB_USER" ] || {
  echo "Error: database user mismatch"; exit 1
}

META="$BACKUP_DIR/backup-metadata.json"
DB_CONTAINER=$("${DC[@]}" ps -q db)
APP_CONTAINER=$("${DC[@]}" ps -a -q nyravio)
test -n "$DB_CONTAINER" && test -n "$APP_CONTAINER" || exit 1
for cfg in "$CFG_CURRENT" "$CFG_RESTORE"; do
  jq -e --slurpfile m "$META" '
    .services.db.environment as $db |
    .services.nyravio.environment as $app |
    $app.SPRING_DATASOURCE_URL == ("jdbc:postgresql://db:5432/" + $db.POSTGRES_DB) and
    $app.SPRING_DATASOURCE_USERNAME == $db.POSTGRES_USER and
    $app.SPRING_DATASOURCE_PASSWORD == $db.POSTGRES_PASSWORD and
    .services.db.environment.POSTGRES_DB == $m[0].db_name and
    .services.db.environment.POSTGRES_USER == $m[0].db_user' "$cfg" >/dev/null || {
      echo "Error: database identity mismatch"; exit 1
    }
done
check_volume() {
  local service=$1 container=$2 target=$3 key=$4 expected cfg
  expected=$(jq -er ".$key" "$META")
  for cfg in "$CFG_CURRENT" "$CFG_RESTORE"; do
    jq -e --arg s "$service" --arg t "$target" --arg n "$expected" '
      . as $c | [.services[$s].volumes[] |
        select(.type == "volume" and .target == $t) |
        .source as $v | $c.volumes[$v].name] == [$n]' "$cfg" >/dev/null || {
          echo "Error: $service volume mismatch in Compose"; exit 1
        }
  done
  docker inspect "$container" | jq -e --arg t "$target" --arg n "$expected" '
    [.[0].Mounts[] | select(.Type == "volume" and .Destination == $t) |
      .Name] == [$n]' >/dev/null || {
        echo "Error: unexpected mount on $service"; exit 1
      }
}
check_volume db "$DB_CONTAINER" /var/lib/postgresql/data db_volume
check_volume nyravio "$APP_CONTAINER" /app/data/uploads uploads_volume

# Verify PostgreSQL major version
STORED_PG=$(jq -re '.pg_version' "$BACKUP_DIR/backup-metadata.json")
CURRENT_PG=$(docker exec "$DB_CONTAINER" psql -X -U "$CURRENT_DB_USER" \
    -d "$(jq -re '.services.db.environment.POSTGRES_DB' "$CFG_CURRENT")" \
    -tAc "SHOW server_version;")
[ "${STORED_PG%%.*}" = "${CURRENT_PG%%.*}" ] || {
  echo "Error: PostgreSQL major version mismatch (backup: $STORED_PG, target: $CURRENT_PG)"; exit 1
}

# Confirm the recorded deployment still uses the same database password.
jq -e --slurpfile restored "$CFG_RESTORE" '
  .services.db.environment.POSTGRES_PASSWORD ==
    $restored[0].services.db.environment.POSTGRES_PASSWORD' "$CFG_CURRENT" >/dev/null || {
    echo "Error: database passwords differ"; exit 1
  }

# TCP credential verification
RESTORE_DB_PASSWORD=$(jq -re '.services.db.environment.POSTGRES_PASSWORD' "$CFG_RESTORE")
printf 'PGPASSWORD=%s\nPGCONNECT_TIMEOUT=10\n' "$RESTORE_DB_PASSWORD" > "$CRED_TMP"
docker exec --env-file "$CRED_TMP" "$DB_CONTAINER" \
    psql -h db -p 5432 -U "$RESTORE_DB_USER" -d "$(jq -re '.services.db.environment.POSTGRES_DB' "$CFG_RESTORE")" \
    -tAc "SELECT 1;" > /dev/null || {
  echo "Error: TCP authentication failed with restored credentials"; exit 1
}

echo "Preflight passed"

# ── Destructive operations ──

"${DC[@]}" stop nyravio

# Save current .env
if [ -f .env ]; then
  ENV_SAVE=$(mktemp "./.env.pre-restore-XXXXXXXXXX")
  cp .env "$ENV_SAVE"
  echo "Existing .env saved as $ENV_SAVE"
fi
cp "$BACKUP_DIR/env.backup" .env
chmod 600 .env

# Restore database (atomic)
docker exec -i "$DB_CONTAINER" psql -X --single-transaction -v ON_ERROR_STOP=1 \
    -U "$RESTORE_DB_USER" -d "$(jq -re '.services.db.environment.POSTGRES_DB' "$CFG_RESTORE")" \
    -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;" \
    -f - < "$BACKUP_DIR/backup.sql"

# Recreate application container
"${DC[@]}" up --no-start --no-deps --no-build --pull never nyravio

# Recheck the new container before clearing uploads.
NEW_CONTAINER=$("${DC[@]}" ps -q -a nyravio)
check_volume nyravio "$NEW_CONTAINER" /app/data/uploads uploads_volume
[ "$(docker inspect --format='{{.Image}}' "$NEW_CONTAINER")" = "$STORED_IMAGE_ID" ] || {
  echo "Error: recreated container has an unexpected image"; exit 1
}
"${DC[@]}" run --rm --pull never --no-deps --user root --entrypoint sh nyravio -c \
    "find /app/data/uploads -mindepth 1 -maxdepth 1 -exec rm -rf {} +"
docker cp - "$NEW_CONTAINER":/app/data/uploads/ < "$BACKUP_DIR/uploads.tar"
"${DC[@]}" run --rm --pull never --no-deps --user root --entrypoint sh nyravio -c \
    "chown -R nyravio:nyravio /app/data/uploads"

# Start and verify
"${DC[@]}" start nyravio
PORT_MAPPING=$("${DC[@]}" port nyravio 8080)
HOST_PORT="${PORT_MAPPING##*:}"
echo "Waiting for readiness on port $HOST_PORT..."
SECONDS=0
TIMEOUT=120
while [ "$SECONDS" -lt "$TIMEOUT" ]; do
  if curl -sf --connect-timeout 5 --max-time 10 \
      "http://localhost:${HOST_PORT}/health/ready" > /dev/null 2>&1; then
    echo "Restore complete — application healthy (${SECONDS}s)"
    exit 0
  fi
  sleep 2
done
echo "Error: not ready within ${TIMEOUT}s"
exit 1
```

## Validate before reopening

Readiness only confirms that the service started. Check a known conversation, an uploaded document and a saved provider connection. Reconcile changes to users, projects and source permissions since the backup. Verify previously revoked links remain inaccessible before admitting traffic. If sharing should resume, remove the temporary Java option, recreate the application and check the old links again with ingress still restricted. Owners can then review and publish new snapshots.

## Preflight checks summary

The restore procedure performs these verifications before any changes:

1. Required tools available
2. All backup artifacts present
3. Database dump checksum matches
4. Uploads archive checksum matches
5. Environment backup checksum matches
6. Application image exists locally with matching ID
7. Compose project identity matches
8. Database name and user match the metadata, both Compose configurations and the application datasource. Database passwords agree across configurations.
9. Volume identities match
10. PostgreSQL major version matches
11. The restored credentials authenticate over TCP against the target database

## Limitations

- **Database rollback is not automatic.** Flyway migrations are forward-only.
- **Image identity is verified.** The image ID in metadata must match locally. Rebuilding from source does not guarantee the same ID.
- **Administrative credentials** require the original signing secret. Retain the dedicated key for legacy records.
- **MCP master keys** (`NYRAVIO_MCP_MASTER_KEYS`) must also be preserved if MCP credentials are stored.
- **Uploads restore is not atomic.** Re-run on failure before starting the application.
- **Compatible deployment required.** Cross-deployment restores are not supported.

## Next steps

- [Backup](/administration/backup/) — create backups
- [Updates](/administration/updates/) — rollback after a failed upgrade
