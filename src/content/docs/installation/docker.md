---
title: Docker Installation
description: Install and run Nyravio using Docker and Docker Compose with prebuilt images or a source build.
---

Choose a source build for the current code or a published application image for a specific release. Both use the [same three services](/installation/deployment-architecture/). Provision model inference separately.

## Build from source

Follow [Quick Start](/getting-started/quick-start/) for prerequisites, setup and launch. The default Compose project builds three images locally.

| Service | Build context | Default image | Internal port |
|---|---|---|---|
| `nyravio` | `.` | `nyravio:local` | 8080 |
| `db` | `./deploy/pgvector` | `nyravio-pgvector:local` | 5432 |
| `tika` | `./deploy/tika` | `nyravio-tika:local` | 9998 |

Only the application port is published. See [Production Deployment](/installation/production-deployment/) before exposing it.

## Prebuilt Docker images

The published application image still needs PostgreSQL and Tika. Choose a [release](https://github.com/LexProfi/Nyravio/releases) with a published image. In Bash, enter its version without the leading `v`. Use the corresponding source tree to build the two supporting services.

```bash
read -rp 'Release number without v: ' release
git clone --branch "v$release" --depth 1 https://github.com/LexProfi/Nyravio.git
cd Nyravio
bash setup.sh
docker compose build db tika
image="ghcr.io/lexprofi/nyravio:$release"
docker pull "$image"
docker image inspect --format '{{index .RepoDigests 0}}' "$image"
```

Compare the digest with the published image metadata. Set `NYRAVIO_IMAGE` in `.env` to the complete verified reference including `@sha256:` and the digest. Keep this setting for later Compose commands. Avoid rebuilding the application under a registry tag.

```bash
docker compose up -d --no-build
docker compose ps
curl -fsS http://localhost:8080/health/ready
```

Wait for readiness, then complete [First-Time Setup](/getting-started/first-time-setup/).

## Manage containers

Use `docker compose logs --tail=100 nyravio` to inspect startup, `docker compose stop` to pause the deployment and `docker compose start` to resume it. Keep logs private. Removing volumes with `down -v` destroys stored data.

Before changing images, read [Updates](/administration/updates/) and preserve a [backup](/administration/backup/).
