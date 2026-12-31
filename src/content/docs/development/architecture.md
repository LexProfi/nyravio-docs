---
title: Architecture Overview
description: Trace a request through Spring Security, model adapters, retrieval, tools and response persistence.
---

The Java 21 application uses Spring Boot for HTTP requests and configuration, Spring Security for access control and Spring Data JPA for persistence. Flyway applies schema migrations. Micrometer supplies metrics to [operations teams](/administration/monitoring/). See [Deployment Architecture](/installation/deployment-architecture/) for runtime dependencies and storage.

## Technology stack

| Component | Technologies |
|---|---|
| Backend | Java 21, Spring Boot 4.1, Spring Security |
| Frontend | Svelte 5, SvelteKit 3, TypeScript 6 |
| Styling | Tailwind CSS 4 |
| Build tools | Gradle 9 (backend), Vite (frontend) |
| Database | PostgreSQL 16, Flyway migrations |
| Vector search | pgvector |
| Document processing | Apache Tika |
| Streaming | Server-Sent Events (SSE) |
| Models | OpenAI-compatible, Anthropic, Google, Local (Ollama) |
| Tools | Model Context Protocol (MCP) |
| Observability | Spring Boot Actuator, Micrometer, Prometheus |
| Deployment | Docker, Docker Compose |

## System diagram

```text
                    Nyravio Workspace
              Svelte / SvelteKit / TypeScript
                            │
                        REST / SSE
                            │
                  Java / Spring Boot
                            │
    ┌───────────────────────────────────────────────┐
    │              Application Backend              │
    │                                               │
    │  Identity & Access    Conversations           │
    │  Context Engine       Projects                │
    │  Memory               Knowledge & Retrieval   │
    │  Model Adapters       Agent Execution         │
    │  Tool Gateway         Artifact Management     │
    │  Administration       Background Tasks        │
    └───────────────────────────────────────────────┘
           │             │              │
           ▼             ▼              ▼
      AI Providers   MCP Servers    PostgreSQL
      Local Models   Apache Tika     pgvector
                                    File Storage
```

## Component boundaries

### Frontend

Presentation, input, streaming display, and accessibility. Administrators enter credentials in the configuration forms. The backend handles provider requests and credential storage.

### Application backend

Identity, authorization, tenant context, conversation state, context assembly, streaming protocol, audit events, quotas, and provider dispatch.

### Provider adapters

Normalized model requests, streaming events, timeouts, retry eligibility, and usage reconciliation. Four adapters are implemented:

- **OpenAI adapter** — OpenAI API and OpenAI-compatible services
- **Anthropic adapter** — Claude models
- **Google adapter** — Gemini models
- **Local adapter** — Ollama and local models

### Knowledge adapters

Access-controlled corpus ingestion and retrieval. Open integrations work independently of optional proprietary services.

### Tool gateway

The server checks registered model capabilities and tool permissions before dispatch. A tool can require an explicit [approval](/user-guide/tools/) before it runs.

### A chat request

1. `CompletionController` accepts the authenticated streaming request and prepares managed conversation history when requested.
2. `CompletionService` resolves execution and selects the normal stream or agent orchestration. Context assembly accounts for available space, instructions and applicable sources.
3. The provider adapter streams events. Tool calls can pause for approval. The client displays activity, citations and partial results as available.
4. `ChatCompletionHandler` handles conversation persistence and execution outcomes. An interrupted reply may require explicit handling in the [conversation](/user-guide/conversations/).

## Cross-cutting invariants

- **Tenant identity** comes from trusted authenticated context, never a client-controlled tenant header alone.
- **Authorization** is enforced at every data boundary and asynchronous continuation.
- **SSRF protection** — unknown or untrusted outbound URLs are validated against a policy.
- **Content safety** — model-generated HTML, citations, tool outputs, markdown links, and file references are treated as untrusted.
- **Stream lifecycle** — a stream may terminate because of client disconnect, tool cancellation, provider failure, quota, or normal completion. Each path has defined cleanup and accounting behavior.
- **Fail closed** — privileged features fail closed. Disabled optional capabilities are invisible or clearly unavailable.

## Key subsystems

### Context Engine

Server-side context assembly with budget-aware prompt window management. Brings together conversation history, user instructions, project information, personal and project-scoped memory, and relevant knowledge. Applies history compression as conversations grow.

### Knowledge pipeline

Document ingestion → text extraction (Tika) → chunking → vector embedding → PostgreSQL/pgvector storage → hybrid search retrieval.

### Agent execution

Multi-step task orchestration with tool interaction, approval controls, progress monitoring, and execution limits.

### Artifact Canvas

Dedicated workspace for code, documents, tables, charts, diagrams, vector graphics, and interactive components. Version history and diff comparison.

## Repository structure

```
backend/     Java backend — API, domain logic, adapters, tests
frontend/    Svelte frontend — UI, workspaces, settings, tests
docs/        Technical documentation
deploy/      PostgreSQL with pgvector and Tika image builds
compose.yaml Application, database and extractor services
```

For the complete directory layout, see [Repository Layout](https://github.com/LexProfi/Nyravio/blob/main/docs/REPOSITORY_LAYOUT.md).

## Next steps

- [Local Development](/development/local-development/) — development environment setup
- [Contributing](/development/contributing/) — how to contribute
