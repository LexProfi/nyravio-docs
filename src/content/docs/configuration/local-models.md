---
title: Connect Ollama
description: Connect Ollama from Docker, discover a tagged model, check its running context and test generation.
---

Run a model on a reachable Ollama server and register it in Nyravio. The standard Compose project does not include Ollama. Check any separately configured tools, embedding providers and web search services before sending sensitive material.

## Prerequisites

- [Ollama](https://ollama.com) installed on your host machine or a reachable server
- Sufficient hardware for your chosen models (varies by model size)
- Network connectivity between Nyravio and the Ollama server

## Installing Ollama

Follow the [official Ollama installation guide](https://ollama.com/download) for your platform.

On the Ollama host, pull a model that fits your hardware and confirm its full name and tag. For example, use [Llama 3.2](https://ollama.com/library/llama3.2).

```bash
ollama pull llama3.2

# List available models
ollama list
```

## Connecting from Docker

Use the server root in the [provider form](/configuration/model-providers/). For an Ollama service on the same private Docker network, use its service name, for example `http://ollama:11434`. For a host service reachable from Docker, try `http://host.docker.internal:11434`. On Linux you may need this entry under the application service.

```yaml
services:
  nyravio:
    extra_hosts:
      - "host.docker.internal:host-gateway"
```

Inside the application container, `localhost` points to that container. The host mapping resolves a name, but Ollama still needs to listen on a reachable interface. Follow the [Ollama network settings](https://docs.ollama.com/faq) and restrict access to authorized clients. Keep the unauthenticated port off public networks.

After changing Compose, recreate the application service from the Nyravio directory.

```bash
docker compose up -d --build nyravio
```

### From localhost

If Nyravio and Ollama run on the same machine without Docker:

- Base URL: `http://localhost:11434`

## Add the connection

1. Open **Settings → Admin → LLM Providers → Add provider**. Set **Provider type** to **Local** and enter a recognizable **Connection name**.
2. Enter the server root from the previous section as **Base URL**. Leave off `/api` and `/v1`. Select **None** for a trusted Ollama server without authentication.
3. If you restrict **Allowed models**, use the exact tagged name from `ollama list`. Enable the connection, save and choose **Test connection**.

## Register an installed model

In **Settings → Admin → Model Management → Add model**, choose your Local connection. For native Ollama, select **Ollama native API** and **Browse models**. For an OpenAI-compatible gateway leave the native option clear. Browsing lists installed models without downloading them. Enter the full tagged ID manually if needed.

The native browser lists installed models through `/api/tags`. The Local adapter sends chat requests to `/v1/chat/completions`. A server or proxy that exposes only the discovery endpoint can list models successfully and still fail on the first message.

Compare the detected context window with the running context. **Use running context** copies the reported value into the draft. Review limits again if the model or connection changes. Finish [registering the model](/configuration/model-providers/#register-a-chat-model).

A running context of 4,096 tokens can be smaller than the model’s advertised capacity. With a 512-token output reserve, 3,584 tokens remain for instructions, messages and tools. Recheck the registration after changing the server’s context configuration.

## Troubleshooting

### Connection refused

Verify Ollama is running:

```bash
curl http://localhost:11434/api/tags
```

### Models not appearing

After connecting the provider, verify that models are pulled and available:

```bash
ollama list
```

### Model listed but no answer

Start a fresh chat with the registered model and ask for a one-sentence reply. If the request fails, compare the full tagged ID with the allowlist, check that the proxy passes the chat path and confirm the Ollama host can load the model. A successful [model list request](https://docs.ollama.com/api/tags) only verifies discovery.

### Slow responses

- Check if the model is using GPU acceleration: `ollama ps`
- Consider a smaller model for faster responses
- Ensure sufficient RAM to avoid swapping

## Next steps

- [Cloud Models](/configuration/cloud-models/) — connect OpenAI, Anthropic or Google
- [System Requirements](/getting-started/system-requirements/) — hardware recommendations
