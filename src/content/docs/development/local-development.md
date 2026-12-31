---
title: Local Development
description: Set up a local development environment for contributing to Nyravio.
---

Nyravio is organized into two main components: a Java backend and a Svelte frontend.

## Prerequisites

| Component | Requirement |
|---|---|
| Backend | JDK 21 (Eclipse Temurin recommended) |
| Frontend | Node.js 22 |
| Database | Docker Compose V2 for local services and Docker for Testcontainers |
| Build | Gradle 9 (included via wrapper) |

## Getting started

Complete the clone and configuration steps of [Quick Start](/getting-started/quick-start/) in a dedicated development checkout. Stop before starting the application container. Use fresh test data and development credentials.

### Key backend modules

| Module | Responsibility |
|---|---|
| `identity` | Authentication, JWT, MFA, federation |
| `chat` | Conversations, streaming, message state |
| `context` | Context engine, budget assembly |
| `llm` | Model adapters (OpenAI, Anthropic, Google, Ollama) |
| `corpus` | Knowledge base, ingestion, retrieval |
| `memory` | Personal and project-scoped memory |
| `tool` | Tool management and execution |
| `toolserver` | MCP server integration |
| `agent` | Multi-step task orchestration |
| `artifact` | Artifact management and canvas |
| `permission` | Fine-grained access control |

## Frontend development

```bash
cd frontend

# Install dependencies
npm ci

# Type checking
npm run check

# Lint
npm run lint

# Unit tests
npm run test:unit

# Build
npm run build

# Development server
npm run dev
```

### Frontend stack

- **Svelte 5** with SvelteKit 3
- **TypeScript 6**
- **Tailwind CSS 4**
- **Vite** for bundling

## Run the services locally

The base Compose file keeps PostgreSQL and Tika inside Docker. To run the application on the host, create `compose.dev.yaml` beside `compose.yaml` in your development checkout.

```yaml
services:
  db:
    ports:
      - "127.0.0.1:5432:5432"
  tika:
    ports:
      - "127.0.0.1:9998:9998"
```

From the repository root, start the dependencies. Use this Bash example only with a trusted, freshly generated `.env` and the default database name and user.

```bash
docker compose -f compose.yaml -f compose.dev.yaml up -d --build --wait db tika
# Read only the three generated values needed by the backend.
while IFS= read -r entry; do
  case "$entry" in
    NYRAVIO_SIGNING_SECRET=*|NYRAVIO_SETUP_TOKEN=*|POSTGRES_PASSWORD=*) export "$entry" ;;
  esac
done < .env
export SPRING_DATASOURCE_PASSWORD=${POSTGRES_PASSWORD:?Run setup.sh first}

export SPRING_DATASOURCE_USERNAME=nyravio
export SPRING_DATASOURCE_URL=jdbc:postgresql://127.0.0.1:5432/nyravio
export NYRAVIO_SERVICES_ALLOW_PRIVATE_NETWORKS=true
export NYRAVIO_SERVICES_EXTRACTOR_URL=http://127.0.0.1:9998
cd backend
./gradlew bootRun
```

In another terminal start the frontend as described above. Vite proxies API requests to `http://localhost:8080`. Check `/health/ready` on the backend before opening the Vite URL. If a browser write returns `Origin validation failed`, compare the Vite origin with the forwarded host. Use the [single-origin Docker deployment](/installation/docker/) for end-to-end sign-in checks. Stop both processes and run `docker compose -f compose.yaml -f compose.dev.yaml down` from the root when finished.

## Verification commands

### Backend

```bash
./gradlew build                    # Full build with tests
./gradlew postgresIntegrationTest  # PostgreSQL integration tests
./gradlew test                     # Unit tests only
```

### Frontend

```bash
npm run check     # Type checking
npm run lint      # ESLint
npm run test:unit # Vitest unit tests
npm run build     # Production build
```

### Full Docker smoke test

```bash
docker compose up -d --build
bash scripts/ci/smoke-test.sh
```

:::caution
`smoke-test.sh` creates test accounts and data. Use it only against ephemeral environments.
:::

## Code style

- Follow established architecture and coding conventions
- Backend: standard Java/Spring patterns
- Frontend: Svelte component conventions, TypeScript strict mode
- Keep changes focused — no unrelated modifications

## Next steps

- [Contributing](/development/contributing/) — contribution guidelines and PR process
- [Architecture Overview](/development/architecture/) — system design and boundaries
