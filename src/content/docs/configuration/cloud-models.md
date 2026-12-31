---
title: Cloud Models
description: Connect OpenAI, Anthropic or Google Gemini, choose the correct authentication method and test a restricted chat model.
---

## Before connecting

Use a provider API key issued for the intended account and environment. Check which model IDs that account can use and who can approve usage charges. A [Nyravio API key](/administration/security/#api-keys) authenticates a user to the workspace and cannot authorize a provider request.

An external provider can receive instructions, conversation history, tool results and relevant document passages. Start with an empty chat and synthetic data. Review [embedding traffic](/configuration/document-processing/) separately.

## Choose the endpoint

As an administrator, open **Settings → Admin → LLM Providers → Add provider**. Give the connection a name that distinguishes the service and environment. For direct connections use the following settings.

| Service | Provider type | Base URL | Auth strategy |
|---|---|---|---|
| OpenAI | OpenAI Compatible | `https://api.openai.com` | Bearer token |
| Anthropic Claude | Anthropic | `https://api.anthropic.com` | Custom header |
| Google Gemini | Google | `https://generativelanguage.googleapis.com` | Custom header |

Enter the API key alone in the credential field. Nyravio adds the bearer prefix for OpenAI, `X-Api-Key` for Anthropic and `x-goog-api-key` for the Google endpoint above. If the operator supplies the key, follow [operator-managed credentials](/configuration/model-providers/#operator-managed-credentials).

Use the base URL exactly as shown. Nyravio appends the versioned request path. Adding `/v1`, `/v1beta` or the full generation path can cause a `404`.

## Verify a model

1. Enter the approved model ID in **Allowed models** to limit this connection. Enable it, save and choose **Test connection**. Use **Check a specific model** with the same ID.
2. [Register a chat model](/configuration/model-providers/#register-a-chat-model) with the saved connection. Select the ID from the browser when available. For Google, omit the `models/` prefix when entering an ID manually.
3. Choose **Group restricted** for the pilot. As a member, ask the model to return the sum of 17 and 25. Confirm a complete answer in the chat and check that an ordinary account outside the allowed groups cannot select the registration. Use a [non-owner account](/administration/access/#give-a-team-access-to-a-model) for this check.

## Diagnose failures

- **Authentication fails.** Verify the account, key and strategy together. Check [the connection result](/configuration/model-providers/#connect-an-endpoint) before changing model settings.
- **Discovery works but chat fails.** Check generation access and the model protocol. The OpenAI Compatible adapter uses `/v1/chat/completions`. A gateway that only lists models or implements a different generation API will need separate evaluation.
- **A gateway replaces the direct endpoint.** Confirm its base path and authentication requirements with the operator. The Google header choice depends on the host. Do not forward a provider key to an unapproved gateway.
- **The model is missing for a colleague.** Check [model visibility and group grants](/administration/access/) before widening access.

To evaluate a model served inside your network, see [Connect Ollama](/configuration/local-models/).
