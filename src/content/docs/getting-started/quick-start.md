---
title: Quick Start
description: Get Nyravio running from source in minutes using Docker.
---

This guide walks you through building and running Nyravio from source. For production deployments with prebuilt images, see [Docker Installation](/installation/docker/).

## Prerequisites

- Docker Engine ≥ 24.0 with Docker Compose V2
- 2 CPU cores and 4 GB RAM (minimum)
- Access to a supported AI provider or local model server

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

- `NYRAVIO_SIGNING_SECRET` — JWT signing key
- `NYRAVIO_ADMIN_ENCRYPTION_KEY` — encryption key for stored credentials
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

The first build takes several minutes. Subsequent starts are faster.

### 4. Open the application

Navigate to **http://localhost:8080** in your browser.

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
