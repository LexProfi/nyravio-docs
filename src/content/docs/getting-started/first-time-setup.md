---
title: First-Time Setup
description: Create your administrator account and connect your first AI model provider.
---

## Create the administrator account

Open **http://localhost:8080** or your configured HTTPS address. Complete the setup form. If the first submission requires authorization, the **Setup Token** field appears. In a private terminal in the installation directory, retrieve the generated token.

```bash
grep '^NYRAVIO_SETUP_TOKEN=' .env
```

Enter only the value and submit again. Successful setup creates an administrator session and opens the workspace. If you see the sign-in page because setup is already complete, use the existing administrator account.

:::caution
When a setup token is configured, every network requires it. The server checks `NYRAVIO_SETUP_NETWORKALLOWLIST` only when no token is configured. A Docker bridge address may fall outside the default loopback list. Keep the token private.
:::

## Get the first answer

Use onboarding or follow [Model Providers](/configuration/model-providers/) to save a connection and register a chat model. The **Admin** tab is available to administrators. Choose [Connect Ollama](/configuration/local-models/) or [Cloud Models](/configuration/cloud-models/) for the exact connection settings.

Start a [conversation](/user-guide/conversations/) and check that the model answers. If the model appears for you but not a colleague, review [visibility and groups](/administration/access/).

## Next steps

- [Upload a document](/user-guide/knowledge/) and verify a citation.
- [Create a project](/user-guide/projects/) and decide which resources to share.
- [Connect a tool server](/user-guide/tools/) and review approval controls.
- [Back up your deployment](/administration/backup/) before accepting user data.
