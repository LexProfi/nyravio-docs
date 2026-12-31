---
title: Quick Start
description: Launch the three-service Docker Compose stack from source and verify application readiness.
---

Use this single-host setup for an evaluation. Review [deployment modes](/installation/production-deployment/#deployment-mode) before planning a rollout. For a published application image, see [Docker Installation](/installation/docker/).

## Prerequisites

Check [System Requirements](/getting-started/system-requirements/). You can install without provider credentials. You will need a reachable model for the first conversation.

## Steps

### 1. Clone the repository

```bash
git clone https://github.com/LexProfi/Nyravio.git
cd Nyravio
```

### 2. Create the configuration

```bash
bash setup.sh
```

The script creates a `.env` file from `.env.example` and generates all required secrets:

- `NYRAVIO_SIGNING_SECRET` — signing secret and source of the administrative encryption key
- `NYRAVIO_ADMIN_ENCRYPTION_KEY` — legacy decryption key
- `POSTGRES_PASSWORD` — PostgreSQL password
- `NYRAVIO_SETUP_TOKEN` — one-time setup wizard token

The script is safe to re-run — it never overwrites existing values.

### 3. Start Nyravio

```bash
docker compose up -d --build
```

Docker Compose builds the application and starts three services:

- **nyravio** — the main application: API + web UI (port 8080)
- **db** — PostgreSQL 16 with pgvector
- **tika** — Apache Tika for document processing

The first build downloads dependencies. Build time depends on network access and available resources.

### 4. Open the application

Check the service status and wait for readiness before opening **http://localhost:8080**.

```bash
docker compose ps
curl -fsS http://localhost:8080/health/ready
```

You will see the initial setup screen. Continue to [First-Time Setup](/getting-started/first-time-setup/) for the next steps.

## Stopping Nyravio

```bash
docker compose down
```

Application data is preserved in Docker volumes (`pgdata` and `uploads`). Your conversations, knowledge, and configuration will be available when you start Nyravio again.

## Next steps

- [First-Time Setup](/getting-started/first-time-setup/) — create your admin account and connect a model provider
- [Environment Variables](/configuration/environment-variables/) — customize your configuration
- [Backup](/administration/backup/) — protect your data
