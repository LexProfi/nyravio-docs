---
title: System Requirements
description: Hardware, software, and provider requirements for running Nyravio.
---

## Hardware

| Resource | Minimum | Recommended |
|---|---|---|
| CPU | 2 cores | 4 cores |
| RAM | 4 GB | 8 GB |
| Storage | 2 GB | Depends on usage |

Running local AI models (via Ollama) requires additional CPU, RAM, and GPU resources beyond the workspace requirements above.

## Software

| Dependency | Version |
|---|---|
| Docker Engine | ≥ 24.0 |
| Docker Compose | V2 (included with Docker Engine) |

Nyravio runs as a set of Docker containers. No other software needs to be installed on the host.

## Ports

| Port | Service | Description |
|---|---|---|
| 8080 | Nyravio | Application (API + frontend). Configurable via `NYRAVIO_PORT`. |

The default port can be changed using the `NYRAVIO_PORT` environment variable.

## Database

Nyravio requires **PostgreSQL 16** with the **pgvector** extension. The default Docker Compose configuration includes a managed PostgreSQL instance — no external database setup is required.

If you prefer an external database, see [Database Configuration](/configuration/database/).

## AI providers

Nyravio requires at least one AI model provider to function. Supported providers:

- **OpenAI** — GPT models and OpenAI-compatible APIs
- **Anthropic** — Claude models
- **Google AI** — Gemini models
- **Local (Ollama)** — local models on your infrastructure

Provider connections are configured after installation through the application interface at **Settings > Providers**.

No provider API keys are required for initial installation.

## Document processing

Nyravio uses **Apache Tika** for document content extraction. It is included in the default Docker Compose configuration and runs automatically — no separate setup is needed.

## Network

- Internet access is required only for pulling Docker images and connecting to cloud AI providers.
- A fully air-gapped deployment is possible when using local models (Ollama) and pre-pulled Docker images.
