---
title: System Requirements
description: Check Docker, CPU, memory and network requirements separately from local inference.
---

## Hardware

| Resource | Minimum | Recommended |
|---|---|---|
| CPU | 2 cores | 4 cores |
| RAM | 4 GB | 8 GB |
| Storage | Space for images and build cache | Allow for documents, indexes and backups |

Running local AI models (via Ollama) requires additional CPU, RAM, and GPU resources beyond the workspace requirements above.

## Software

| Dependency | Version |
|---|---|
| Docker Engine | ≥ 24.0 |
| Docker Compose | V2 plugin with `docker compose` |
| Source checkout | Git, Bash and a secret generator such as OpenSSL |

Docker runs the Node.js frontend build and JDK backend build in separate stages. The host needs neither toolchain for the container workflow. See [Deployment Architecture](/installation/deployment-architecture/) for the runtime services.

The source build downloads packages and build dependencies as well as Docker images. The application Dockerfile fetches x86_64 packages. Check architecture compatibility before building on other platforms. For an isolated network, prepare all three images and arrange access to your inference endpoints in advance.

## Services and ports

The default [Docker deployment](/installation/docker/) publishes the application on port 8080. PostgreSQL 16 with pgvector and Apache Tika are internal services. Change the binding with `NYRAVIO_PORT` and use [HTTPS](/installation/reverse-proxy/) for remote access.

## AI providers

Installation requires no provider API keys. For chat, connect a [provider](/configuration/model-providers/) or [local model](/configuration/local-models/) reachable from the backend. Plan extra resources for local inference.
