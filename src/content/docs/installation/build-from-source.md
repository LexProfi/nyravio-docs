---
title: Build from Source
description: Build Nyravio from source for local development or customization.
---

Building from source is useful when you want to contribute to Nyravio, modify the code, or run the latest development state.

## Prerequisites

For a **Docker-based build** (recommended):
- Docker Engine ≥ 24.0 with Docker Compose V2

For **local development** without Docker:
- JDK 21 (Eclipse Temurin recommended)
- Node.js 22
- PostgreSQL 16 with pgvector extension
- Gradle 9 (included via wrapper)

## Docker build

The standard Docker build compiles both backend and frontend inside containers — no local JDK or Node.js is required.

```bash
git clone https://github.com/LexProfi/Nyravio.git
cd Nyravio
bash setup.sh
docker compose up -d --build
```

The multi-stage Dockerfile:

1. **Frontend build** — Node 22 Alpine, `npm ci`, `npm run build` (SvelteKit SPA via adapter-static)
2. **Backend build** — Eclipse Temurin JDK 21 Alpine, Gradle bootJar (backend only)
3. **Runtime** — Eclipse Temurin JRE 21 Alpine, copies artifacts from both build stages, non-root user, health checks

The two build stages run independently. The runtime stage merges the backend JAR and the pre-built SPA into a single container that serves both on port 8080.

## Local development

### Backend

```bash
cd backend
./gradlew build
```

Integration tests with PostgreSQL and pgvector:

```bash
./gradlew postgresIntegrationTest
```

Integration tests require an available Docker daemon (Testcontainers).

### Frontend

```bash
cd frontend
npm ci
npm run check
npm run lint
npm run test:unit
npm run build
```

### Running locally

For local development, you still need PostgreSQL with pgvector and optionally Apache Tika. The simplest approach is to start only the infrastructure services:

```bash
# Start only the database and Tika
docker compose up -d db tika

# Run the backend with Gradle (from the backend directory)
./gradlew bootRun

# Run the frontend dev server (from the frontend directory)
npm run dev
```

## Build configuration

The Dockerfile accepts a `NYRAVIO_VERSION` build argument:

```bash
docker compose build --build-arg NYRAVIO_VERSION=1.0.0
```

If omitted, the version defaults to `0.0.1-SNAPSHOT`.

## Verification

After building and starting:

```bash
# Liveness probe
curl http://localhost:8080/health/live

# Readiness probe (includes database connectivity)
curl http://localhost:8080/health/ready
```

For a full automated verification suite (CI environments only):

```bash
bash scripts/ci/smoke-test.sh
```

:::caution
`smoke-test.sh` creates test accounts and data. Run it only against ephemeral environments, never against production or user-facing deployments.
:::

## Next steps

- [Local Development](/development/local-development/) — development workflow and tools
- [Contributing](/development/contributing/) — contribution guidelines
- [Architecture Overview](/development/architecture/) — system design
