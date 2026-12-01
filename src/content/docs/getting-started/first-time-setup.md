---
title: First-Time Setup
description: Create your administrator account and connect your first AI model provider.
---

After starting Nyravio for the first time, you need to complete the initial setup.

## Create the administrator account

Navigate to **http://localhost:8080** (or your configured address). You will see the setup wizard.

### Setup token

The setup wizard requires a **setup token** to authorize the initial account creation. This prevents unauthorized access during deployment.

Find your setup token in the `.env` file:

```bash
grep NYRAVIO_SETUP_TOKEN .env
```

Enter this token in the setup form when prompted.

:::caution
The setup token is a one-time authorization mechanism. After the administrator account is created, the setup wizard is no longer accessible.
:::

### Why the token is needed

Docker bridge networks assign container-internal IP addresses (e.g., `172.x.x.x`) that do not match the default loopback allowlist. The setup token bypasses network-based access control entirely, which is the recommended approach for Docker deployments.

If you prefer network-based access control instead, you can configure `NYRAVIO_SETUP_NETWORKALLOWLIST` in your `.env` file to include your Docker subnet (e.g., `172.16.0.0/12,127.0.0.1,::1`).

## Connect a model provider

After signing in, navigate to **Settings > Providers** and configure your first model connection.

Nyravio supports four provider types:

| Provider | What it connects to |
|---|---|
| **OpenAI** | OpenAI API and OpenAI-compatible services |
| **Anthropic** | Claude models |
| **Google** | Gemini models |
| **Ollama** | Local models running on your infrastructure |

For each provider, you will need:

- An **API key** (for cloud providers)
- A **base URL** (for Ollama or custom endpoints)

See [Model Providers](/configuration/model-providers/) for detailed provider configuration.

## Start working

Once a provider is connected and at least one model is available:

1. Create a new conversation from the sidebar.
2. Select a model from the model selector.
3. Send your first message.

You can now explore [Projects](/getting-started/#key-capabilities), configure [Knowledge](/configuration/document-processing/), or set up additional [Integrations](/configuration/model-providers/).

## Recommended next steps

- **Configure an embedding provider** for semantic document search and knowledge retrieval.
- **Set up MCP master keys** (`NYRAVIO_MCP_MASTER_KEYS`) if you plan to use Model Context Protocol tool servers.
- **Back up your `.env` file** — it contains encryption keys required to recover stored credentials. See [Backup](/administration/backup/).
