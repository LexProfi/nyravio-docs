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
| Database | Docker (for PostgreSQL via Testcontainers) |
| Build | Gradle 9 (included via wrapper) |

## Getting started

```bash
git clone https://github.com/LexProfi/Nyravio.git
cd Nyravio
```

## Backend development

```bash
cd backend

# Build and run all tests
./gradlew build

# Run the application
./gradlew bootRun
```

### Integration tests

Integration tests use Testcontainers with PostgreSQL and pgvector:

```bash
./gradlew postgresIntegrationTest
```

This requires a running Docker daemon.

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

## Running locally without full Docker

Start only the infrastructure services:

```bash
# From the project root
docker compose up -d db tika

# Backend (from backend/)
./gradlew bootRun

# Frontend (from frontend/)
npm run dev
```

This gives you hot-reload for both backend and frontend while using Docker only for PostgreSQL and Tika.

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
