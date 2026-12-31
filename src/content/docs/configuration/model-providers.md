---
title: Model Providers
description: Connect a model endpoint, register a chat model and verify access from a user account.
---

Choose [Connect Ollama](/configuration/local-models/) for a local server or [Cloud Models](/configuration/cloud-models/) for provider-specific URLs and authentication. A connection defines how Nyravio reaches a service. A model registration controls which model people can select.

## Connect an endpoint

Sign in as an administrator. Open **Settings → Admin → LLM Providers → Add provider**. Choose the protocol that your endpoint implements.

| Provider type | Endpoint |
|---|---|
| OpenAI Compatible | OpenAI or a compatible service |
| Anthropic | Anthropic API |
| Google | Google model API |
| Local | A local server such as [Ollama](/configuration/local-models/) |

1. Give the connection a recognizable name. Check the base URL from the application network.
2. Choose the authentication strategy required by the endpoint. Enter its credentials or use the operator-managed option below. Only use **None** for a trusted service that permits unauthenticated requests.
3. To restrict the connection, enter comma-separated model IDs in **Allowed models**. Enable the connection and save.
4. Choose **Test connection**. Use **Check a specific model** to check an individual ID. Repeat the test after rotating credentials.

A `401` indicates an authentication failure. For `403`, check permission to read metadata. A `404` can mean that the model is unavailable or the endpoint does not support the discovery request. Even a successful metadata check leaves generation untested. Send a message after registering the model.

### Operator-managed credentials

For a new connection, clear **Enabled** and save without a key or custom headers. If the UI blocks new keys, choose **None** temporarily while the connection is disabled. Give the operator the saved connection index and the intended authentication strategy.

The operator must configure exactly one `nyravio.provider-secrets.bindings` entry for the tenant ID and connection index. The provider type, base URL and authentication strategy must match the final connection settings exactly. Use an `env:VARIABLE_NAME` or `file:/absolute/path` reference accessible inside the application container. Use HTTPS. Only **Local** connections can use HTTP with this option.

Once the binding is active, edit the connection, choose the intended authentication strategy and select **Use operator-managed credential**. Saving removes any stored key and custom headers. Enable the connection, save and test it.

## Register a chat model

1. Open **Settings → Admin → Model Management → Add model**. Select the saved connection.
2. Browse available models or enter the exact **Base model ID**. Give the registration a distinct **Display name**. For [Ollama](/configuration/local-models/#register-an-installed-model), check the native protocol setting.
3. Set the context window and output limit to fit the running model. The input budget must also cover instructions, history and tools. Enable **Function calling** only after verifying structured tool support.
4. Set **Visibility**. Choose **Group restricted** for [selected groups](/administration/access/) or **Organization-wide** for general workspace use. Save the registration.
5. Sign in as an intended user. Open a new [conversation](/user-guide/conversations/), select the display name and send a short question. Verify a complete response before enabling additional capabilities.

If another administrator changed the configuration while you were editing, reload the latest settings and review the differences before saving again. For an empty picker, check [Troubleshooting](/reference/troubleshooting/#models-not-appearing).
